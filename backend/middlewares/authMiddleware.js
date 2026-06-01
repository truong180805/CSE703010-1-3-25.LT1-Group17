const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
    // Lấy token từ header Authorization (định dạng: Bearer <token>)
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Không tìm thấy token xác thực hoặc sai định dạng!' });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Giải mã token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Gắn thông tin user vào request để các Controller sau có thể sử dụng
        req.user = decoded; 
        next(); // Cho phép đi tiếp vào Controller
    } catch (error) {
        return res.status(401).json({ error: 'Token không hợp lệ hoặc đã hết hạn!' });
    }
};

module.exports = authenticate;