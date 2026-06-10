import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.connect()
    .then(() => {
        console.log('Успішно підключено до PostgreSQL через pg!');
    })
    .catch((err) => {
        console.error('Помилка підключення до БД:', err.message);
    });

export default pool;