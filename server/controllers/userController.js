import { pool } from '../config/db.js';

export const getUserProfile = async (req, res) => {
    try {
        const userId = req.user.id; 
        const user = await pool.query('SELECT id, email, first_name, last_name, phone, is_admin FROM users WHERE id = $1', [userId]);
        
        if (user.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Користувача не знайдено" });
        }
        
        res.json({ success: true, data: user.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};