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
        // Lấy lịch sử, sắp xếp mới nhất lên đầu
        const history = await TestHistory.find({ userId }).sort({ createdAt: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi server khi lấy lịch sử.' });
    }
};

module.exports = { runTest, getHistory };