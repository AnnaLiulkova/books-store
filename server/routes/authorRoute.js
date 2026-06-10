import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

// ОТРИМАННЯ ВСІХ АВТОРІВ
router.get('/all', async (req, res) => {
    try {
        const result = await pool.query('SELECT id, first_name, last_name, biography FROM authors ORDER BY last_name ASC');
        const data = result.rows.map(author => ({
            id: author.id,
            _id: author.id.toString(), // Для сумісності з React
            name: `${author.first_name} ${author.last_name}`,
            firstName: author.first_name,
            lastName: author.last_name,
            biography: author.biography
        }));
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ДОДАВАННЯ АВТОРА
router.post('/add', async (req, res) => {
    try {
        const { first_name, last_name, biography } = req.body;
        await pool.query('INSERT INTO authors (first_name, last_name, biography) VALUES ($1, $2, $3)', [first_name, last_name, biography]);
        res.json({ success: true, message: "Автора успішно додано" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// РЕДАГУВАННЯ АВТОРА
router.post('/edit', async (req, res) => {
    try {
        const { id, first_name, last_name, biography } = req.body;
        await pool.query('UPDATE authors SET first_name = $1, last_name = $2, biography = $3 WHERE id = $4', [first_name, last_name, biography, id]);
        res.json({ success: true, message: "Автора оновлено" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ВИДАЛЕННЯ АВТОРА
router.post('/delete', async (req, res) => {
    try {
        const { id } = req.body;
        await pool.query('DELETE FROM authors WHERE id = $1', [id]);
        res.json({ success: true, message: "Автора видалено" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;