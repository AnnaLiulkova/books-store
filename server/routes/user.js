import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import authUser from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_123';

// РЕЄСТРАЦІЯ КОРИСТУВАЧА 
router.post('/register', async (req, res) => {
    try {
        const { firstName, lastName, phone, email, password } = req.body;

        if (!firstName || !lastName || !phone || !email || !password) {
            return res.json({ success: false, message: "Заповніть усі поля" });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const nameRegex = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ']{2,30}$/;
        const phoneRegex = /^(?:\+38)?(0\d{9})$/;
        const passwordRegex = /^(?=.*[a-zA-Zа-яА-ЯіІїЇєЄґҐ])(?=.*\d).{6,}$/;

        if (!nameRegex.test(firstName)) return res.json({ success: false, message: "Ім'я повинно містити лише літери (мінімум 2)" });
        if (!nameRegex.test(lastName)) return res.json({ success: false, message: "Прізвище повинно містити лише літери (мінімум 2)" });
        if (!phoneRegex.test(phone)) return res.json({ success: false, message: "Некоректний номер телефону (напр. 0971234567)" });
        if (!emailRegex.test(email)) return res.json({ success: false, message: "Некоректний формат Email" });
        if (!passwordRegex.test(password)) return res.json({ success: false, message: "Пароль має містити мінімум 6 символів (літери та цифри)" });

        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) return res.json({ success: false, message: "Користувач з таким email вже існує" });
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await pool.query(
            `INSERT INTO users (first_name, last_name, phone, email, password_hash, is_admin) 
             VALUES ($1, $2, $3, $4, $5, false) RETURNING id, first_name, last_name, phone, email`,
            [firstName, lastName, phone, email, hashedPassword]
        );

        const createdUser = newUser.rows[0];
        const token = jwt.sign({ id: createdUser.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({ 
            success: true, token, 
            user: { id: createdUser.id, email: createdUser.email, firstName: createdUser.first_name, lastName: createdUser.last_name, phone: createdUser.phone } 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ВХІД КОРИСТУВАЧА 
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) return res.json({ success: false, message: "Користувача не знайдено" });

        const user = userResult.rows[0];
        if (user.is_admin === true) return res.json({ success: false, message: "Доступ заборонено. Адміни авторизуються в іншій панелі." });

        let isMatch = false;
        if (user.password_hash.startsWith('hashed_pass_') || password === user.password_hash) {
            isMatch = (password === user.password_hash || user.password_hash === `hashed_pass_${password.split('@')[0] || ''}`); 
        } else {
            isMatch = await bcrypt.compare(password, user.password_hash);
        }

        if (!isMatch) return res.json({ success: false, message: "Невірний пароль" });

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ 
            success: true, token, 
            user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name, phone: user.phone } 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ПЕРЕВІРКА СЕСІЇ 
router.get('/me', authUser, async (req, res) => {
    try {
        const userResult = await pool.query('SELECT id, first_name, last_name, email, phone, is_admin FROM users WHERE id = $1', [req.userId]);
        if (userResult.rows.length === 0) return res.status(404).json({ success: false, message: "Користувача не знайдено" });
        
        const u = userResult.rows[0];
        res.json({ success: true, user: { id: u.id, email: u.email, firstName: u.first_name, lastName: u.last_name, phone: u.phone, is_admin: u.is_admin } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ОТРИМАННЯ АДРЕС
router.get('/addresses', authUser, async (req, res) => {
    try {
        const addrResult = await pool.query('SELECT id, delivery_address, is_default FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id ASC', [req.userId]);
        res.json({ success: true, addresses: addrResult.rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// СТВОРЕННЯ ЗАМОВЛЕННЯ 
router.post('/orders/place', authUser, async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const userId = req.userId; 
        const { address, items, amount, paymentMethod } = req.body;

        if (!address || !items || !amount || !paymentMethod) {
            return res.status(400).json({ success: false, message: "Відсутні дані замовлення" });
        }

        const deliveryAddressString = address.address || `Телефон: ${address.phone || 'Не вказано'}`;
        
        let addressId;

        const existingAddress = await client.query(
            `SELECT id FROM addresses WHERE user_id = $1 AND delivery_address = $2 LIMIT 1`,
            [userId, deliveryAddressString]
        );

        if (existingAddress.rows.length > 0) {
            addressId = existingAddress.rows[0].id;
        } else {
            const addressResult = await client.query(
                `INSERT INTO addresses (user_id, delivery_address, is_default) VALUES ($1, $2, false) RETURNING id`, 
                [userId, deliveryAddressString]
            );
            addressId = addressResult.rows[0].id;
        }
        
        const orderResult = await client.query(
            `INSERT INTO orders (user_id, address_id, total_amount, payment_method, is_paid, status) VALUES ($1, $2, $3, $4, $5, 'Processing') RETURNING id`,
            [userId, addressId, amount, paymentMethod, paymentMethod === 'stripe']
        );
        
        for (const item of items) {
            const finalBookId = item.id || item._id; 
            await client.query(`INSERT INTO order_items (order_id, book_id, book_name, quantity, price) VALUES ($1, $2, $3, $4, $5)`, [orderResult.rows[0].id, finalBookId, item.name, item.quantity, item.price]);
            //зменшення залишку та блокування покупок
            await client.query(`UPDATE books SET stock_quantity = stock_quantity - $1 WHERE id = $2`, [item.quantity, finalBookId]);
        }

        await client.query('COMMIT');
        res.json({ success: true, message: "Замовлення успішно створено!" });
    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ success: false, message: error.message });
    } finally {
        client.release();
    }
});

// ВХІД АДМІНІСТРАТОРА
router.post('/admin-login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) return res.json({ success: false, message: "Користувача не знайдено" });

        const user = userResult.rows[0];
        if (user.is_admin !== true) return res.json({ success: false, message: "Доступ заборонено." });

        let isMatch = false;
        if (user.password_hash.startsWith('hashed_pass_') || password === user.password_hash) {
            isMatch = (password === user.password_hash || user.password_hash === `hashed_pass_${password.split('@')[0] || ''}`); 
        } else {
            isMatch = await bcrypt.compare(password, user.password_hash);
        }

        if (!isMatch) return res.json({ success: false, message: "Невірний пароль" });

        const token = jwt.sign({ id: user.id, is_admin: user.is_admin }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ 
            success: true, token, 
            user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name, phone: user.phone, is_admin: user.is_admin } 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ОТРИМАННЯ ВСІХ КОРИСТУВАЧІВ
router.get('/all', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT u.id, u.first_name, u.last_name, u.email, u.phone,
                (SELECT json_agg(json_build_object('address', a.delivery_address, 'is_default', a.is_default)) FROM addresses a WHERE a.user_id = u.id) AS addresses,
                (SELECT array_agg(o.id) FROM orders o WHERE o.user_id = u.id) AS orders
            FROM users u ORDER BY u.id DESC
        `);

        const data = result.rows.map(user => ({
            ...user,
            addresses: user.addresses || [],
            orders: (user.orders || []).filter(orderId => orderId !== null)
        }));

        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;