# 07 · Đăng nhập nhân viên

Mốc thiết kế `v1-shared-layout`.

Thử vào quầy với thông tin giả. Màn này chỉ mô phỏng đăng nhập.

## 1. Mở nhanh để thử

- [Mở màn 07](index.html) · Để trống cả hai ô rồi bấm **Đăng nhập vào hệ thống**.
- Nhập **owner** và mật khẩu giả **demo**, nhấn Enter.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Biểu mẫu | Mở trang | Điền hai ô và gửi |
| S1 | Vào hệ thống | Gửi hai ô đã điền | Quay lại bằng trình duyệt |

## 3. S0 · Biểu mẫu

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chưa nhập | Quan sát chữ owner rồi bấm đăng nhập | Đây là gợi ý. Trình duyệt yêu cầu điền tên và giữ nguyên trang |
| Thiếu mật khẩu | Nhập owner rồi gửi lần nữa | Ô mật khẩu nhận cảnh báo bắt buộc. Tên vẫn còn |
| Nhập lại | Dùng Tab đến ô mật khẩu, gõ demo rồi xóa | Ký tự được che. Sau khi xóa, gửi vẫn bị chặn |

## 4. S1 · Vào hệ thống

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thành công | Nhập hai giá trị bất kỳ và bấm nút | Mở tổng quan với vai trò Chủ cửa hàng. Thử đổi vai trò rồi đăng nhập lại để thấy vai trò được đặt lại |
| Giới hạn | Thử một mật khẩu giả khác | Không có nhánh sai mật khẩu, chờ xác thực hoặc khóa tài khoản |

## 5. Kiểm tra trước khi duyệt

- [ ] Thử thiếu từng ô rồi sửa tại chỗ.
- [ ] Gửi bằng Enter và bằng nút, kiểm tra vai trò.
- [ ] Thu hẹp màn hình, kiểm tra hai ô và nút khi bàn phím mở.
