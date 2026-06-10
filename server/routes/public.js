import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

// КАТЕГОРІЇ (КЛІЄНТ)
router.get('/categories', async (req, res) => {
    try {
        const result = await pool.query('SELECT id, name, image_url FROM categories;');
        const formatted = result.rows.map(cat => ({
            _id: cat.id.toString(),
            name: cat.name,
            image: cat.image_url
        }));
        res.json({ success: true, data: formatted });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


// ПОПУЛЯРНІ КНИГИ
router.get('/books/popular', async (req, res) => {
    try {
        const limit = req.query.limit ? Number(req.query.limit) : 6;
        const query = `
            SELECT b.id, b.name, b.price, b.offer_price, b.popular, b.stock_quantity,
            (SELECT json_agg(bi.image_url ORDER BY bi.position ASC) FROM book_images bi WHERE bi.book_id = b.id) AS images
            FROM books b 
            WHERE b.is_active = true 
            ORDER BY b.popular DESC, b.name ASC LIMIT $1;
        `;
        const result = await pool.query(query, [limit]);
        const formatted = result.rows.map(book => ({
            _id: book.id.toString(), name: book.name, price: Number(book.price), offerPrice: Number(book.offer_price),
            stock_quantity: book.stock_quantity, inStock: book.stock_quantity > 0, 
            image: book.images && book.images.length > 0 ? book.images : ['/assets/placeholder.png']
        }));
        res.json({ success: true, data: formatted, books: formatted });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// КАТАЛОГ ТА ФІЛЬТРАЦІЯ
router.get('/books', async (req, res) => {
    try {
        const { category, languages, authors, priceMin, priceMax, inStock, outOfStock, onlyDiscount, sort, search } = req.query;

        const priceRangeQuery = `SELECT MIN(COALESCE(offer_price, price)) as min_p, MAX(COALESCE(offer_price, price)) as max_p FROM books WHERE is_active = true`;
        const priceRangeResult = await pool.query(priceRangeQuery);
        const absoluteMin = priceRangeResult.rows[0].min_p !== null ? Number(priceRangeResult.rows[0].min_p) : 0;
        const absoluteMax = priceRangeResult.rows[0].max_p !== null ? Number(priceRangeResult.rows[0].max_p) : 3000;
        //1 та 15 запити
        let query = `
            SELECT b.id, b.name, b.description, b.price, b.offer_price, b.isbn, b.publication_year, b.pages, b.stock_quantity, b.popular, c.name AS category_name, l.name AS language_name,
                (SELECT json_agg(bi.image_url ORDER BY bi.position ASC) FROM book_images bi WHERE bi.book_id = b.id) AS images,
                (SELECT json_agg(json_build_object('first_name', a.first_name, 'last_name', a.last_name, 'biography', a.biography))
                 FROM book_authors ba JOIN authors a ON ba.author_id = a.id WHERE ba.book_id = b.id) AS authors_data
            FROM books b
            LEFT JOIN categories c ON b.category_id = c.id
            LEFT JOIN languages l ON b.language_id = l.id
            WHERE b.is_active = true
        `;
        const values = [];
        let paramIndex = 1;
        
        //4 та 19 запити
        if (search) {
            query += ` AND (b.name ILIKE $${paramIndex} OR CAST(b.isbn AS TEXT) ILIKE $${paramIndex} OR EXISTS (SELECT 1 FROM book_authors ba3 JOIN authors a3 ON ba3.author_id = a3.id WHERE ba3.book_id = b.id AND (a3.first_name ILIKE $${paramIndex} OR a3.last_name ILIKE $${paramIndex} OR (a3.first_name || ' ' || a3.last_name) ILIKE $${paramIndex})))`;
            values.push(`%${search}%`);
            paramIndex++;
        }
        
        //18 запит
        if (category && category !== 'all') { query += ` AND c.name = $${paramIndex++}`; values.push(category); }

        const finalMin = (priceMin !== undefined && priceMin !== null && priceMin !== '') ? Number(priceMin) : absoluteMin;
        const finalMax = (priceMax !== undefined && priceMax !== null && priceMax !== '') ? Number(priceMax) : absoluteMax;

        query += ` AND COALESCE(b.offer_price, b.price) >= $${paramIndex++}`; values.push(finalMin);
        query += ` AND COALESCE(b.offer_price, b.price) <= $${paramIndex++}`; values.push(finalMax);

        if (inStock === 'true' && outOfStock !== 'true') query += ` AND b.stock_quantity > 0`;
        //5 запит
        else if (outOfStock === 'true' && inStock !== 'true') query += ` AND b.stock_quantity = 0`;
        //6 запит
        if (onlyDiscount === 'true') query += ` AND b.offer_price IS NOT NULL AND b.offer_price > 0`;

        if (languages) {
            const langArray = languages.split(',');
            const placeholders = langArray.map(() => `$${paramIndex++}`).join(',');
            query += ` AND l.name IN (${placeholders})`;
            values.push(...langArray);
        }

        if (authors) {
            const authorArray = authors.split(',');
            const placeholders = authorArray.map(() => `$${paramIndex++}`).join(',');
            query += ` AND EXISTS (SELECT 1 FROM book_authors ba2 JOIN authors a2 ON ba2.author_id = a2.id WHERE ba2.book_id = b.id AND (a2.first_name || ' ' || a2.last_name) IN (${placeholders}))`;
            values.push(...authorArray);
        }

        switch (sort) {
            case 'price-asc': query += ` ORDER BY COALESCE(b.offer_price, b.price) ASC`; break;
            case 'price-desc': query += ` ORDER BY COALESCE(b.offer_price, b.price) DESC`; break;
            case 'newest': query += ` ORDER BY b.publication_year DESC NULLS LAST`; break;
            case 'oldest': query += ` ORDER BY b.publication_year ASC NULLS LAST`; break;
            //6 запит
            case 'popular': default: query += ` ORDER BY b.popular DESC, b.name ASC`; break;
        }

        const result = await pool.query(query, values);
        const formattedBooks = result.rows.map(book => {
            let authorNames = "Невідомий автор";
            let authorsDataArray = [];
            if (book.authors_data && book.authors_data.length > 0) {
                authorNames = book.authors_data.map(a => `${a.first_name} ${a.last_name}`).join(', ');
                authorsDataArray = book.authors_data.map(a => ({ name: `${a.first_name} ${a.last_name}`, biography: a.biography }));
            }
            return {
                id: book.id, _id: book.id.toString(), name: book.name, description: book.description,
                price: Number(book.price), offerPrice: Number(book.offer_price), isbn: book.isbn,
                publicationYear: book.publication_year, pages: book.pages, author: authorNames, authorsData: authorsDataArray,
                language: book.language_name || 'Не вказано',
                image: book.images && book.images.length > 0 ? book.images : ['/assets/placeholder.png'],
                category: book.category_name || "Uncategorized", popular: book.popular,
                inStock: book.stock_quantity > 0, stockQuantity: book.stock_quantity
            };
        });

        res.json({ success: true, data: formattedBooks, books: formattedBooks, minPrice: absoluteMin, maxPrice: absoluteMax });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;