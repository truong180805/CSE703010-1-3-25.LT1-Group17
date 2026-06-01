require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Import các file định tuyến
const authRoutes = require('./routes/auth');
const testRoutes = require('./routes/test');

const app = express();
app.use(cors());
app.use(express.json());

// Kết nối MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Đã kết nối thành công tới MongoDB'))
    .catch((err) => console.error('❌ Lỗi kết nối MongoDB:', err));

// Định tuyến (Routing)
// Mọi request bắt đầu bằng /api/auth sẽ được chuyển cho authRoutes xử lý
app.use('/api/auth', authRoutes);
app.use('/api/test', testRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend đang chạy tại http://localhost:${PORT}`);
});