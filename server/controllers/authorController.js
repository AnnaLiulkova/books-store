import pool from '../config/db.js';

export const getAuthors = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM authors ORDER BY last_name');
        res.json({ success: true, data: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const addAuthor = async (req, res) => {
    try {
        const { first_name, last_name, biography } = req.body;
        await pool.query('INSERT INTO authors (first_name, last_name, biography) VALUES ($1, $2, $3)',
            [first_name, last_name, biography]);
        res.json({ success: true, message: "Автор доданий" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateAuthor = async (req, res) => {
    try {
        const { id, first_name, last_name, biography } = req.body;
        await pool.query('UPDATE authors SET first_name = $1, last_name = $2, biography = $3 WHERE id = $4', 
            [first_name, last_name, biography, id]);
        res.json({ success: true, message: "Дані автора оновлено" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteAuthor = async (req, res) => {
    try {
        const { id } = req.body;
        const checkBooks = await pool.query('SELECT 1 FROM book_authors WHERE author_id = $1 LIMIT 1', [id]);
        if (checkBooks.rows.length > 0) {
            return res.json({ success: false, message: "Не можна видалити: у цього автора ще є книги в каталозі!" });
        }

        await pool.query('DELETE FROM authors WHERE id = $1', [id]);
        res.json({ success: true, message: "Автор видалений" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};