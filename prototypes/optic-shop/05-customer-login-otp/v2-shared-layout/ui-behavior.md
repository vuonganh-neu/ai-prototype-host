# 05 · Đăng nhập khách hàng bằng mã OTP

Mốc thiết kế `v2-shared-layout`.

Thử xác thực số điện thoại và nhận diện hồ sơ. Mã chỉ hiện trong mô phỏng, không gửi SMS thật. Chọn số trên thanh demo sẽ gửi mã ngay. Muốn thử nhập tay, bắt đầu từ biểu mẫu trống.

## 1. Mở nhanh để thử

- [Mở màn 05](index.html) · Chọn **0912345678** rồi **Điền mã đúng** để vào thẳng hồ sơ.
- Chọn **0936778899** để thử ba hồ sơ hoặc **0969000111** để thử chưa có hồ sơ.
- Bật **Rút ngắn thời gian** trước khi xin mã. **Làm lại** để thử lượt khác, tải lại trang nếu cần xóa mọi lượt cũ.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Điện thoại | Mở trang hoặc chọn đổi số | Gửi mã xác thực |
| S1 | Sáu ô OTP | Gửi thành công | Nhập đủ sáu chữ số hoặc đổi số |
| S2 | Khóa tạm thời | Vượt lượt nhập hoặc gửi | Thử lại khi hết giờ hoặc dùng số khác |
| S3 | Chọn hồ sơ | Xác thực đúng 0936778899 | Chọn một người |
| S4 | Chưa có hồ sơ | Xác thực đúng 0969000111 | Thử số điện thoại khác |
| S5 | Thành công | Xác thực đúng 0912345678 hoặc chọn người | Vào tra cứu, đổi hồ sơ hoặc đăng xuất |

## 3. S0 · Điện thoại

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Rỗng và thiếu | Gửi khi trống, sau đó gõ 09123 và gửi | Có hướng dẫn và lỗi thiếu số. Con trỏ trở lại ô điện thoại |
| Sai đầu số | Thử 0123456789 | Không qua bước nhập mã. Dùng đầu 03, 05, 07, 08 hoặc 09 và đủ 10 chữ số |
| Hợp lệ | Gõ 0912345678 hoặc dán +84912345678, đổi tùy chọn ghi nhớ và gửi | Số được chuẩn hóa, hiển thị theo nhóm. Bước sau che phần giữa số. Tùy chọn ghi nhớ đi cùng kết quả minh họa |

## 4. S1 · Sáu ô OTP

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Nhập tay | Gõ từng số, dùng Backspace, phím trái phải rồi dán cả mã thử | Tiêu điểm di chuyển giữa các ô. Nhập đủ sáu số tự kiểm tra. Có thể ẩn mã thử trên thẻ và xem SMS mô phỏng |
| Mã sai | Bấm **Điền mã sai** một lần | Các ô báo lỗi, rung và xóa. Còn 4 lần thử. Khi còn tối đa 2 lần, cảnh báo nguy cơ khóa rõ hơn |
| Gửi lại | Quan sát nút đang đếm ngược rồi bấm **Bỏ đếm ngược**, chọn Gửi lại mã | Mã và thời hạn được cấp lại, lượt gửi giảm. Dùng mã mới nhất. Thời gian chờ thường 60 giây, rút ngắn còn 10 giây |
| Hết hạn | Bấm **Cho mã hết hạn** hoặc đợi 5 phút, chế độ nhanh 30 giây | Ô mã bị xóa và khóa, thay thời hạn bằng cảnh báo. Bỏ đếm ngược nếu cần rồi xin mã mới |
| Đổi số | Trở lại ô điện thoại trước khi nhập đủ mã | Có thể sửa số. Quay lại cùng số vẫn chịu giới hạn gửi |

## 5. S2 · Khóa tạm thời

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Sai quá lượt | Từ mã mới, bấm Điền mã sai 5 lần liên tiếp | Chuyển sang khóa vì nhập sai, mã bị hủy, nút Thử lại chưa dùng được |
| Gửi quá lượt | Từ đầu, xin một mã rồi bỏ đếm ngược và gửi lại hai lần. Thử xin lần thứ tư | Lượt thứ ba có cảnh báo cuối. Lần tiếp theo trong 15 phút bị khóa do số lần gửi |
| Phục hồi | Bấm **Mở khoá** trên thanh demo, đợi đồng hồ về 0 rồi bấm Thử lại | Trở về nhập số với thông báo có thể xin mã mới. Khóa do sai mã là 15 phút, chế độ nhanh 1 phút. Khóa do gửi quá lượt kéo dài đến hết cửa sổ 15 phút tính từ lượt đầu ở cả hai chế độ |

## 6. S3 · Chọn hồ sơ

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Gia đình | So Phạm Đức Huy, Phạm Thu Hà và Phạm Gia Bảo | Ba thẻ có tên, quan hệ con hoặc phụ huynh và thông tin phân biệt. Chọn người cần xem |

## 7. S4 · Chưa có hồ sơ

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đặt lịch | Bấm Đặt lịch đo mắt | Hiện hộp thông báo minh họa. Đóng để trở lại, đổi số để thử lại |

## 8. S5 · Thành công

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Một người | Đọc lời chào và kết quả thử | Hiện Nguyễn Minh Anh, không có nút đổi hồ sơ. Bấm Vào tra cứu để thấy nhãn xác nhận minh họa tại chỗ |
| Nhiều người | Bấm Đổi sang hồ sơ khác rồi chọn người khác | Quay lại danh sách gia đình, tên thay đổi mà không xin lại mã |
| Đăng xuất | Bấm đăng xuất | Trở về nhập số, có thông báo đăng xuất và kết quả về chưa xác thực |

## 9. Kiểm tra trước khi duyệt

- [x] Thử nhập và dán mã trên màn hẹp, kiểm tra số che và vị trí con trỏ.
- [x] Phân biệt sai mã, hết hạn, hai lý do khóa và mở lại.
- [x] Thử đủ ba kết quả xác thực và đường quay về.
