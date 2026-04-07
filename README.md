# API Testing Tool (Web-based)

## 📌 Giới thiệu

Dự án này xây dựng một hệ thống kiểm thử API tự động trên nền tảng web nhằm mô phỏng quy trình kiểm thử trong thực tế. Hệ thống cho phép người dùng định nghĩa các test case (giá trị kỳ vọng), tự động gửi request đến API, sau đó so sánh kết quả trả về với giá trị mong đợi để đưa ra kết luận chính xác.

Ứng dụng cho phép người dùng:

* Nhập API cần kiểm thử
* Định nghĩa test case (kỳ vọng)
* Tự động gửi request
* So sánh kết quả thực tế với kỳ vọng
* Đưa ra kết luận PASS / FAIL

---

## 🎯 Mục tiêu

* Mô phỏng quy trình kiểm thử API thực tế
* Thể hiện rõ:

  * Test case
  * Expected vs Actual
  * PASS / FAIL
* Áp dụng kiến thức:

  * Black-box testing
  * Functional testing
  * Non-functional testing (response time)

---

## 🏗️ Kiến trúc hệ thống

```
Frontend (React)
        ↓
Backend (Node.js - Express)
        ↓
API cần kiểm thử
        ↓
So sánh kết quả
        ↓
Trả về PASS / FAIL
```

---

## 📥 Input (Đầu vào)

### 1. Thông tin API

* URL
* Method (GET, POST, PUT, DELETE)
* Header (JSON)
* Body (JSON)

### 2. Test Case

* Expected Status Code
* Expected Response Body (toàn bộ hoặc một phần)

---

## ⚙️ Process (Xử lý)

1. Validate dữ liệu đầu vào
2. Gửi request đến API
3. Nhận response (status + body)
4. So sánh:

   * Status code
   * Response body
5. Đánh giá:

   * PASS nếu tất cả đúng
   * FAIL nếu có sai
6. (Mở rộng) Đo thời gian phản hồi

---

## 📤 Output (Đầu ra)

* Kết quả tổng: PASS / FAIL
* Bảng chi tiết:

| Tiêu chí | Expected | Actual | Result |
| -------- | -------- | ------ | ------ |
| Status   | 200      | 200    | ✅      |
| id       | 1        | 2      | ❌      |

* Response time (ms)
* Hiển thị trực quan (màu xanh / đỏ)

---

## 🚀 Tính năng

### ✅ Cơ bản

* Gửi request API
* Định nghĩa test case
* So sánh expected vs actual
* Hiển thị PASS / FAIL

### 🔥 Nâng cao

* Chạy nhiều test case
* Hiển thị lỗi chi tiết
* Highlight field sai
* Lưu lịch sử test (optional)
* Export kết quả (JSON / CSV)

---

## 🧠 Phạm vi kiểm thử

| Loại kiểm thử  | Hỗ trợ             |
| -------------- | ------------------ |
| Black-box      | ✅                  |
| Functional     | ✅                  |
| Non-functional | ⚠️ (response time) |
| White-box      | ❌                  |

---

## 🛠️ Công nghệ sử dụng

* Frontend: React
* Backend: Node.js (Express)
* HTTP Client: Axios / Fetch

---

## ▶️ Cách chạy project

### 1. Clone repo

```
git clone <repo-url>
cd <project-folder>
```

### 2. Cài đặt

#### Backend

```
cd backend
npm install
npm start
```

#### Frontend

```
cd frontend
npm install
npm start
```

---

## 🧪 Ví dụ test

API:

```
https://jsonplaceholder.typicode.com/posts/1
```

Expected:

```
status: 200
id: 1
```

Kết quả:

```
PASS
```

---

## 📊 Định hướng phát triển

* Tích hợp nhiều test suite
* Hỗ trợ authentication
* So sánh JSON nâng cao
* Thêm kiểm thử hiệu năng (load test)



Sử dụng cho mục đích học tập.
