# Web Security Lab — Trung tâm Thử nghiệm Bảo mật Web

Ứng dụng web mô phỏng khai thác và phòng chống các lỗ hổng bảo mật web phổ biến, phục vụ bài tập lớn học phần **An toàn và Bảo mật Thông tin**.

## Các chuyên đề thực hành

1. **01. SQL Injection (`/sql-injection`)**
   - Mô phỏng truy vấn tìm kiếm tài khoản và đăng nhập với 3 chế độ: *Dễ bị tấn công*, *Lọc từ khóa thô sơ*, và *Truy vấn có tham số (Prepared Statement)*.
   - Hiển thị câu lệnh SQL thực thi và đối chiếu mã nguồn trước – sau khi vá.

2. **02. Cross-Site Scripting — XSS (`/xss` & `/binh-luan`)**
   - Mô phỏng cả **Reflected XSS** và **Stored XSS** trong môi trường sandbox an toàn.
   - Hỗ trợ kiểm chứng các cơ chế phòng chống: *Mã hóa đầu ra HTML (Output Encoding)* và *CSP + HttpOnly Cookie*.

3. **03. Cryptographic Failures (`/cryptographic-failures`)**
   - So sánh 3 cơ chế lưu mật khẩu: *Plaintext*, *MD5 không Salt*, và *Bcrypt + Salt ngẫu nhiên*.
   - Mô phỏng dò ngược mật khẩu (Rainbow Table) và mã nguồn khắc phục chuẩn.

## Công nghệ sử dụng

- React, TypeScript, Tailwind CSS, Vite

## Hướng dẫn chạy trên máy cá nhân

```bash
npm install
npm run dev
```
