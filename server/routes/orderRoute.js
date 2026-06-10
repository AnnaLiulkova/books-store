import express from 'express';
import pool from '../config/db.js';
import authUser from '../middleware/auth.js';

const router = express.Router();


// ЗАМОВЛЕННЯ КОРИСТУВАЧА (Для фронтенду клієнта)
router.get('/userorders', authUser, async (req, res) => {
    try {
        // req.userId береться з вашого middleware authUser
        const userId = req.userId || req.body.userId;

        const query = `
    SELECT 
        o.id, o.created_at AS date, o.total_amount AS amount, o.status, o.payment_method,
        COALESCE(
            json_agg(
                json_build_object('name', oi.book_name, 'quantity', oi.quantity, 'price', oi.price::FLOAT)
            ) FILTER (WHERE oi.id IS NOT NULL), '[]'
        ) AS items
    FROM orders o
            LEFT JOIN order_items oi ON o.id = oi.order_id
            WHERE o.user_id = $1
            GROUP BY o.id
            ORDER BY o.created_at DESC;
        `;

        const result = await pool.query(query, [userId]);

        const formattedOrders = result.rows.map(order => ({
            ...order,
            amount: Number(order.amount)
        }));

        res.json({ success: true, orders: formattedOrders });
    } catch (error) {
        console.error("Помилка замовлень користувача:", error);
        res.status(500).json({ success: false, message: error.message });
    }
});


// ОТРИМАННЯ ВСІХ ЗАМОВЛЕНЬ (для адмін-панелі)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                o.id, o.total_amount, o.payment_method, o.is_paid, o.status, o.created_at,
                a.delivery_address, u.first_name, u.last_name, u.phone,
                json_agg(json_build_object(
                    'book', json_build_object('name', oi.book_name, 'offerPrice', oi.price, 'image', ARRAY['/assets/placeholder.png']),
                    'quantity', oi.quantity
                )) AS items
            FROM orders o
            LEFT JOIN addresses a ON o.address_id = a.id
            LEFT JOIN order_items oi ON o.id = oi.order_id
            LEFT JOIN users u ON o.user_id = u.id   
            GROUP BY o.id, a.delivery_address, u.first_name, u.last_name, u.phone
            ORDER BY o.id DESC
        `);

        const data = result.rows.map(o => ({
            _id: o.id.toString(),
            amount: Number(o.total_amount),
            isPaid: o.is_paid,
            paymentMethod: o.payment_method,
            status: o.status,
            createdAt: o.created_at,
            address: { city: o.delivery_address || 'Не вказано', country: '' },
            customer: {
                firstName: o.first_name || 'Гість',
                lastName: o.last_name || '',
                phone: o.phone || 'Немає телефону'
            },
            items: o.items || []
        }));

        res.json({ success: true, data });
    } catch (error) {
        console.error("Помилка отримання замовлень:", error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ОНОВЛЕННЯ СТАТУСУ ЗАМОВЛЕННЯ
router.post('/status', async (req, res) => {
    try {
        const { orderId, status } = req.body;
        await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, orderId]);
        res.json({ success: true, message: "Статус оновлено" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;