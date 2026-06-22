const axios = require('axios');
const TestHistory = require('../models/TestHistory');

// Hàm đệ quy so sánh JSON (Partial Match - Functional Testing)
function compareObjects(expected, actual) {
    if (typeof expected !== 'object' || expected === null) return expected === actual;
    for (let key in expected) {
        if (!actual.hasOwnProperty(key)) return false;
        if (typeof expected[key] === 'object') {
            if (!compareObjects(expected[key], actual[key])) return false;
        } else if (expected[key] !== actual[key]) return false;
    }
    return true;
}

// Hàm chạy kiểm thử và lưu lịch sử
const runTest = async (req, res) => {
    try {
        const { url, method, headers, body, expectedStatus, expectedBody } = req.body;
        const userId = req.user.userId; // Lấy từ authMiddleware

        const testResult = {
            userId,
            testCaseName: `${method} ${url}`,
            url, method,
            expected: { status: expectedStatus, body: expectedBody },
            actual: { status: null, body: null },
            responseTime: 0,
            statusResult: 'FAIL',
            bodyResult: 'FAIL',
            overallResult: 'FAIL',
            errorDetails: []
        };

        const startTime = Date.now(); // Bắt đầu đo hiệu năng
        try {
            // Gửi request thực tế (Black-box testing)
            const response = await axios({
                url, method,
                headers: headers || {},
                data: body || {},
                validateStatus: () => true // Bắt mọi status code thay vì ném lỗi
            });
            testResult.responseTime = Date.now() - startTime;
            testResult.actual.status = response.status;
            testResult.actual.body = response.data;
        } catch (error) {
            testResult.responseTime = Date.now() - startTime;
            testResult.errorDetails.push('Lỗi gửi request: ' + error.message);
        }

        // Đánh giá Expected vs Actual
        if (expectedStatus) {
            testResult.statusResult = (Number(expectedStatus) === testResult.actual.status) ? 'PASS' : 'FAIL';
            if(testResult.statusResult === 'FAIL') {
                testResult.errorDetails.push(`Status code sai. Expected: ${expectedStatus}, Actual: ${testResult.actual.status}`);
            }
        } else {
            testResult.statusResult = 'SKIPPED';
        }

        if (expectedBody && Object.keys(expectedBody).length > 0) {
            testResult.bodyResult = compareObjects(expectedBody, testResult.actual.body) ? 'PASS' : 'FAIL';
            if(testResult.bodyResult === 'FAIL') testResult.errorDetails.push('Response Body không khớp cấu trúc kỳ vọng.');
        } else {
            testResult.bodyResult = 'SKIPPED';
        }

        // Kết luận
        const isStatusPass = testResult.statusResult === 'PASS' || testResult.statusResult === 'SKIPPED';
        const isBodyPass = testResult.bodyResult === 'PASS' || testResult.bodyResult === 'SKIPPED';
        
        if ((testResult.statusResult !== 'SKIPPED' || testResult.bodyResult !== 'SKIPPED') && isStatusPass && isBodyPass) {
            testResult.overallResult = 'PASS';
        }

        // Lưu vào MongoDB
        const newHistory = new TestHistory(testResult);
        await newHistory.save();

        res.json(newHistory); // Trả kết quả về cho Frontend

    } catch (error) {
        res.status(500).json({ error: 'Lỗi server khi chạy kiểm thử.' });
    }
};

// Hàm lấy danh sách lịch sử kiểm thử của người dùng
const getHistory = async (req, res) => {
    try {
        const userId = req.user.userId;
        
        // 1. Nhận các tham số từ Frontend gửi lên qua query string (URL)
        // Nếu không gửi, mặc định là trang 1, mỗi trang 10 dòng
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10; 
        const startDate = req.query.startDate;
        const endDate = req.query.endDate;

        // 2. Xây dựng bộ lọc dữ liệu (Query Filter)
        const query = { userId }; // Luôn chỉ lấy data của user đang đăng nhập

        // Xử lý lọc theo khoảng thời gian nếu người dùng có chọn
        if (startDate || endDate) {
            query.createdAt = {}; // Khởi tạo object createdAt
            if (startDate) {
                // Ép về thời điểm 00:00:00 của ngày bắt đầu
                query.createdAt.$gte = new Date(new Date(startDate).setHours(0, 0, 0, 0));
            }
            if (endDate) {
                // Ép về thời điểm 23:59:59 của ngày kết thúc
                query.createdAt.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
            }
        }

        // 3. Tính toán vị trí bỏ qua (skip) cho thuật toán phân trang
        // VD: Trang 1 -> bỏ qua 0 dòng. Trang 2 -> bỏ qua 10 dòng đầu.
        const skip = (page - 1) * limit;

        // 4. Truy vấn Database (Chạy song song 2 lệnh để tối ưu tốc độ)
        const [historyData, totalRecords] = await Promise.all([
            // Lệnh 1: Lấy đúng số lượng dữ liệu của trang hiện tại
            TestHistory.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            // Lệnh 2: Đếm TỔNG SỐ dữ liệu thỏa mãn bộ lọc (để tính ra tổng số trang)
            TestHistory.countDocuments(query)
        ]);

        // 5. Tính tổng số trang
        const totalPages = Math.ceil(totalRecords / limit);

        // 6. Trả dữ liệu về cho Frontend
        res.json({
            data: historyData, // Mảng dữ liệu lịch sử
            pagination: {
                currentPage: page,
                totalPages: totalPages,
                totalRecords: totalRecords,
                limit: limit
            }
        });

    } catch (error) {
        console.error("Lỗi truy xuất lịch sử:", error);
        res.status(500).json({ error: 'Lỗi server khi lấy lịch sử.' });
    }
};

module.exports = { runTest, getHistory };