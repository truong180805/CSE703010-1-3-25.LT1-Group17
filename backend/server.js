const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json()); // Hỗ trợ parse body dạng JSON

// Hàm đệ quy để kiểm tra Expected Body có nằm trong Actual Body không (Partial Match)
// Giúp kiểm thử viên chỉ cần kiểm tra các field quan trọng, bỏ qua các field động (như id, created_at)
function compareObjects(expected, actual) {
    if (typeof expected !== 'object' || expected === null) {
        return expected === actual;
    }
    for (let key in expected) {
        if (!actual.hasOwnProperty(key)) return false;
        if (typeof expected[key] === 'object') {
            if (!compareObjects(expected[key], actual[key])) return false;
        } else if (expected[key] !== actual[key]) {
            return false;
        }
    }
    return true;
}

// API chính để nhận Test Case và thực hiện kiểm thử
app.post('/api/run-test', async (req, res) => {
    // 1. Nhận thông tin Test Case từ Input (Frontend gửi lên)
    const { url, method, headers, body, expectedStatus, expectedBody } = req.body;

    // Validate cơ bản
    if (!url || !method) {
        return res.status(400).json({ error: 'URL và Method là bắt buộc' });
    }

    const testResult = {
        testCase: `${method} ${url}`,
        expected: { status: expectedStatus, body: expectedBody },
        actual: { status: null, body: null },
        responseTime: 0,
        statusResult: 'FAIL',
        bodyResult: 'FAIL',
        overallResult: 'FAIL',
        errorDetails: []
    };

    const startTime = Date.now(); // Bắt đầu đo thời gian (Non-functional testing)

    try {
        // 2. Gửi HTTP Request (Black-box testing)
        const response = await axios({
            url: url,
            method: method,
            headers: headers || {},
            data: body || {},
            validateStatus: () => true // Không ném lỗi nếu status code >= 400 (để test các case fail)
        });

        // 3. Nhận Response
        const endTime = Date.now();
        testResult.responseTime = endTime - startTime; // Đơn vị: ms
        testResult.actual.status = response.status;
        testResult.actual.body = response.data;

    } catch (error) {
        // Xử lý lỗi nếu URL không tồn tại hoặc server sập
        const endTime = Date.now();
        testResult.responseTime = endTime - startTime;
        testResult.actual.error = error.message;
        testResult.errorDetails.push('Lỗi khi gửi request: ' + error.message);
        return res.json(testResult); // Trả về FAIL do lỗi hệ thống
    }

    // 4. So sánh (Expected vs Actual)
    
    // 4.1 So sánh Status Code
    if (expectedStatus) {
        if (Number(expectedStatus) === testResult.actual.status) {
            testResult.statusResult = 'PASS';
        } else {
            testResult.errorDetails.push(`Status không khớp. Expected: ${expectedStatus}, Actual: ${testResult.actual.status}`);
        }
    } else {
        testResult.statusResult = 'SKIPPED'; // Nếu không nhập expected status
    }

    // 4.2 So sánh Body
    if (expectedBody && Object.keys(expectedBody).length > 0) {
        const isBodyMatch = compareObjects(expectedBody, testResult.actual.body);
        if (isBodyMatch) {
            testResult.bodyResult = 'PASS';
        } else {
            testResult.errorDetails.push('Body dữ liệu không khớp với cấu trúc kỳ vọng.');
        }
    } else {
        testResult.bodyResult = 'SKIPPED';
    }

    // 5. Kết luận tổng thể
    const isStatusPass = testResult.statusResult === 'PASS' || testResult.statusResult === 'SKIPPED';
    const isBodyPass = testResult.bodyResult === 'PASS' || testResult.bodyResult === 'SKIPPED';
    
    // Phải có ít nhất 1 tiêu chí được test thì mới đánh giá, nếu đều PASS/SKIPPED thì tổng thể là PASS
    if ((testResult.statusResult !== 'SKIPPED' || testResult.bodyResult !== 'SKIPPED') && isStatusPass && isBodyPass) {
        testResult.overallResult = 'PASS';
    }

    // 6. Trả kết quả về cho Frontend hiển thị
    res.json(testResult);
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Backend Test Engine đang chạy tại http://localhost:${PORT}`);
});