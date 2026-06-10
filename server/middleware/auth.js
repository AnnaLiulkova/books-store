import jwt from 'jsonwebtoken';

const authUser = async (req, res, next) => {
    const { token } = req.headers;

    if (!token) {
        return res.status(401).json({ success: false, message: 'Немає авторизації, увійдіть знову' });
    }

    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key_123');
        req.userId = token_decode.id;
        
        next();
    } catch (error) {
        console.error("Помилка автентифікації:", error);
        res.status(401).json({ success: false, message: 'Сесія застаріла або токен невалідний' });
    }
};

export default authUser;