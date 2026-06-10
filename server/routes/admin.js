import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import pool from '../config/db.js';

const router = express.Router();

// НАЛАШТУВАННЯ ЗАВАНТАЖЕННЯ ФАЙЛІВ (MULTER)
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// МЕТАДАНІ
router.get('/metadata', async (req, res) => {
    try {
        const categories = await pool.query("SELECT * FROM categories");
        const languages = await pool.query("SELECT * FROM languages");
        const authors = await pool.query("SELECT * FROM authors");
        res.json({ success: true, categories: categories.rows, languages: languages.rows, authors: authors.rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// КЕРУВАННЯ КНИГАМИ (АДМІН)
router.post('/books/single', async (req, res) => {
    try {
        const { id } = req.body;
        const query = `
            SELECT b.*, c.name as category_name, l.name as language_name,
                (SELECT json_agg(bi.image_url ORDER BY bi.position ASC) FROM book_images bi WHERE bi.book_id = b.id) AS images,
                (SELECT json_agg(json_build_object('id', a.id, 'name', a.first_name || ' ' || a.last_name)) 
                 FROM book_authors ba JOIN authors a ON ba.author_id = a.id WHERE ba.book_id = b.id) AS authors_data
            FROM books b
            LEFT JOIN categories c ON b.category_id = c.id
            LEFT JOIN languages l ON b.language_id = l.id
            WHERE b.id = $1
        `;
        const result = await pool.query(query, [id]);
        if(result.rows.length === 0) return res.status(404).json({ success: false, message: "Книгу не знайдено" });

        const book = result.rows[0];
        const formattedBook = {
            id: book.id, name: book.name, description: book.description,
            price: Number(book.price), offerPrice: Number(book.offer_price),
            stockQuantity: book.stock_quantity, popular: book.popular,
            isbn: book.isbn, pages: book.pages, publicationYear: book.publication_year, 
            language: book.language_name, authorsData: book.authors_data || [],     
            category: { name: book.category_name }, image: book.images || []
        };
        res.json({ success: true, data: formattedBook });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/books/toggle-active', async (req, res) => {
    try {
        const { id, is_active } = req.body;
        await pool.query('UPDATE books SET is_active = $1 WHERE id = $2', [is_active, id]);
        res.json({ success: true, message: "Статус успішно змінено" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/books/delete', async (req, res) => {
    try {
        const { id } = req.body;
        const checkOrder = await pool.query('SELECT id FROM order_items WHERE book_id = $1 LIMIT 1', [id]);
        if (checkOrder.rows.length > 0) return res.json({ success: false, isUsedInOrders: true, message: "Ця книга є в замовленнях клієнтів." });

        await pool.query('DELETE FROM book_images WHERE book_id = $1', [id]);
        await pool.query('DELETE FROM book_authors WHERE book_id = $1', [id]);
        await pool.query('DELETE FROM books WHERE id = $1', [id]);
        res.json({ success: true, message: "Книгу успішно видалено" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/books/admin-list', async (req, res) => {
    try {
        const query = `
            SELECT b.id, b.name, b.price, b.offer_price, b.stock_quantity, b.is_active, b.popular, c.name AS category_name,
            (SELECT json_agg(bi.image_url ORDER BY bi.position ASC) FROM book_images bi WHERE bi.book_id = b.id) AS images
            FROM books b LEFT JOIN categories c ON b.category_id = c.id ORDER BY b.id DESC
        `;
        const result = await pool.query(query);
        const formattedBooks = result.rows.map(book => ({
            _id: book.id.toString(), name: book.name, price: Number(book.price), offerPrice: Number(book.offer_price),
            stockQuantity: book.stock_quantity, is_active: book.is_active, category: book.category_name || "Не вказано",
            image: book.images && book.images.length > 0 ? book.images : ['/assets/placeholder.png']
        }));
        res.json({ success: true, data: formattedBooks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/books/add', upload.array('images', 6), async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const { name, description, price, offerPrice, stock_quantity, category_id, language_id, popular, isbn, pages, publicationYear, authors } = req.body;

        if (!name || !price || !isbn) return res.json({ success: false, message: "Відсутні обов'язкові поля" });

        const cleanOfferPrice = offerPrice === '' || offerPrice === 'null' ? null : offerPrice;
        const cleanCategoryId = category_id === '' || category_id === 'null' ? null : category_id;
        const cleanLanguageId = language_id === '' || language_id === 'null' ? null : language_id;
        const cleanPages = pages === '' || pages === 'null' ? null : pages;
        const cleanYear = publicationYear === '' || publicationYear === 'null' ? null : publicationYear;

        const insertBookQuery = `
            INSERT INTO books (name, description, price, offer_price, stock_quantity, category_id, language_id, popular, isbn, pages, publication_year, is_active) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true) RETURNING id;
        `;
        const bookResult = await client.query(insertBookQuery, [name, description, price, cleanOfferPrice, stock_quantity || 0, cleanCategoryId, cleanLanguageId, popular === 'true' || popular === true, isbn, cleanPages, cleanYear]);
        const newBookId = bookResult.rows[0].id;

        const authorIds = authors ? JSON.parse(authors) : [];
        for (const authorId of authorIds) {
            await client.query('INSERT INTO book_authors (book_id, author_id) VALUES ($1, $2)', [newBookId, authorId]);
        }

        const newFiles = req.files || [];
        for (let i = 0; i < newFiles.length; i++) {
            await client.query('INSERT INTO book_images (book_id, image_url, position) VALUES ($1, $2, $3)', [newBookId, `/uploads/${newFiles[i].filename}`, i]);
        }

        await client.query('COMMIT');
        res.json({ success: true, message: "Книгу успішно додано!" });
    } catch (error) {
        await client.query('ROLLBACK');
        if (error.code === '23505' && error.constraint === 'books_isbn_key') return res.json({ success: false, message: "Помилка: Книга з таким ISBN вже існує в базі!" });
        res.status(500).json({ success: false, message: error.message });
    } finally {
        client.release();
    }
});

router.post('/books/edit', upload.array('newImages', 6), async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const { id, name, description, price, offerPrice, stock_quantity, category_id, language_id, popular, isbn, pages, publicationYear, authors, existingImages } = req.body;

        if (!id || !name || !price || !isbn) return res.json({ success: false, message: "Відсутні обов'язкові поля" });

        const cleanOfferPrice = offerPrice === '' || offerPrice === 'null' ? null : offerPrice;
        const cleanCategoryId = category_id === '' || category_id === 'null' ? null : category_id;
        const cleanLanguageId = language_id === '' || language_id === 'null' ? null : language_id;

        await client.query(`
            UPDATE books SET name = $1, description = $2, price = $3, offer_price = $4, stock_quantity = $5, popular = $6, isbn = $7, pages = $8, publication_year = $9, category_id = $10, language_id = $11 WHERE id = $12
        `, [name, description, price, cleanOfferPrice, stock_quantity, popular === 'true' || popular === true, isbn, pages || null, publicationYear || null, cleanCategoryId, cleanLanguageId, id]);

        const authorIds = authors ? JSON.parse(authors) : [];
        await client.query('DELETE FROM book_authors WHERE book_id = $1', [id]);
        
        try { await client.query(`SELECT setval(pg_get_serial_sequence('book_authors', 'id'), COALESCE((SELECT MAX(id) FROM book_authors), 1))`); } catch (e) {}

        for (const authorId of authorIds) {
            await client.query('INSERT INTO book_authors (book_id, author_id) VALUES ($1, $2)', [id, authorId]);
        }

        const oldImages = existingImages ? JSON.parse(existingImages) : [];
        const newFiles = req.files || [];
        let finalImages = [];

        oldImages.forEach(img => { finalImages[img.position] = img.url; });
        let fileIndex = 0;
        for (let i = 0; i < oldImages.length + newFiles.length; i++) {
            if (!finalImages[i] && newFiles[fileIndex]) { finalImages[i] = `/uploads/${newFiles[fileIndex].filename}`; fileIndex++; }
        }
        finalImages = finalImages.filter(url => url !== undefined);

        await client.query('DELETE FROM book_images WHERE book_id = $1', [id]);
        for (let position = 0; position < finalImages.length; position++) {
            await client.query(`INSERT INTO book_images (book_id, image_url, position) VALUES ($1, $2, $3)`, [id, finalImages[position], position]);
        }

        await client.query('COMMIT');
        res.json({ success: true, message: "Книгу успішно оновлено!" });
    } catch (error) {
        await client.query('ROLLBACK');
        if (error.code === '23505') {
            if (error.constraint === 'books_isbn_key') return res.json({ success: false, message: "Помилка: Книга з таким ISBN вже існує!" });
        }
        res.status(500).json({ success: false, message: error.message });
    } finally {
        client.release();
    }
});

export default router;