const mongoose = require('mongoose');

const testHistorySchema = new mongoose.Schema({
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', // Liên kết với bảng User
        required: true 
    },
    testCaseName: { type: String }, // VD: "GET /api/users"
    url: { type: String, required: true },
    method: { type: String, required: true },
    responseTime: { type: Number }, // Lưu ms (Non-functional testing)
    
    // Dữ liệu so sánh
    expected: {
        status: { type: Number },
        body: { type: mongoose.Schema.Types.Mixed } // Mixed cho phép lưu chuỗi JSON bất kỳ
    },
    actual: {
        status: { type: Number },
        body: { type: mongoose.Schema.Types.Mixed }
    },
    
    // Kết quả đánh giá
    statusResult: { type: String, enum: ['PASS', 'FAIL', 'SKIPPED'] },
    bodyResult: { type: String, enum: ['PASS', 'FAIL', 'SKIPPED'] },
    overallResult: { type: String, enum: ['PASS', 'FAIL'] },
    errorDetails: [{ type: String }] // Danh sách các lỗi chi tiết
}, { timestamps: true }); // Tự động lưu thời gian test (createdAt)

module.exports = mongoose.model('TestHistory', testHistorySchema);