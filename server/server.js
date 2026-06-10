import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './config/db.js';
import orderRouter from './routes/orderRoute.js';
import userRouter from './routes/user.js'; 
import authorRouter from './routes/authorRoute.js';
import adminRouter from './routes/admin.js';
import publicRouter from './routes/public.js';

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(cors());
app.use(express.json());

app.use('/assets', express.static(path.join(__dirname, '../client/public/assets')));
app.use('/uploads', express.static('uploads'));

app.use('/api/user', userRouter);
app.use('/api/order', orderRouter);
app.use('/api/authors', authorRouter);

app.use('/api', adminRouter);
app.use('/api', publicRouter);

const runDatabaseUpdates = async () => {
    try {
        await pool.query(`SELECT setval(pg_get_serial_sequence('addresses', 'id'), COALESCE(MAX(id)+1, 1)) FROM addresses;`);
        await pool.query(`SELECT setval(pg_get_serial_sequence('orders', 'id'), COALESCE(MAX(id)+1, 1)) FROM orders;`);
        await pool.query(`SELECT setval(pg_get_serial_sequence('categories', 'id'), COALESCE(MAX(id)+1, 1)) FROM categories;`);
        await pool.query(`SELECT setval(pg_get_serial_sequence('authors', 'id'), COALESCE(MAX(id)+1, 1)) FROM authors;`);
        await pool.query(`SELECT setval(pg_get_serial_sequence('books', 'id'), COALESCE(MAX(id)+1, 1)) FROM books;`);
        console.log("Лічильники ID успішно налаштовані.");
    } catch (error) {
        console.log("Помилка налаштування ID:", error.message);
    }
};

app.listen(PORT, async () => {
    //await runDatabaseUpdates(); 
    console.log(`Server is running beautifully on http://localhost:${PORT} with pure PG!`);
});