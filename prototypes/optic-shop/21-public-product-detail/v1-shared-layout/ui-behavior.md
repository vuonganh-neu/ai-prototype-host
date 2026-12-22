# 21 · Chi tiết sản phẩm

Mốc thiết kế `v1-shared-layout`.

Thử một gọng có nhiều màu và số góc ảnh khác nhau. Mỗi lượt mở lại bắt đầu từ lựa chọn mẫu.

## 1. Mở nhanh để thử

- [Mở màn 21](index.html) · Mở gọng Titanium mặc định hoặc [mở trực tiếp PRD-01](index.html?id=PRD-01).
- Đổi **Đen mờ** sang **Bạc** khi đang xem góc 45°.
- So với [mẫu khác](index.html?id=PRD-02). Một số mẫu lặp lại phần thông tin tĩnh, nên dùng PRD-01 để thử đủ thao tác.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Thông tin sản phẩm | Mở trang | Quay lại danh mục hoặc chọn biến thể |
| S1 | Màu và ảnh | Chọn Đen mờ | Chọn màu khác hoặc thử gọng |
| S2 | Giữ mẫu và đặt lịch | Bấm **Đặt giữ mẫu / Hỏi mua & Đo mắt** | Đóng, Esc, bấm nền hoặc gửi |

## 3. S0 · Thông tin sản phẩm

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đọc nhanh | Đối chiếu thương hiệu, SKU, hàng tại tiệm, tên và giá | Gọng mặc định giá 1.450.000đ. Bên dưới có kích thước 49-20-145, PD khuyến nghị khoảng 69 mm và khoảng phù hợp 64–72 mm |
| Nội dung dài | Cuộn từ ảnh xuống video, mô tả và thông số | Vùng video tách khỏi ảnh. Nếu trình phát ngoài báo lỗi, vẫn thử được các góc ảnh và thao tác hỏi mua |

## 4. S1 · Màu và ảnh

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đổi góc | Bấm Chính diện, Góc 45° rồi Kích thước | Ảnh lớn thay tại chỗ, chỉ nút góc đang xem được nhấn |
| Đổi màu | Từ góc 45° bấm Bạc | Giá lên 1.490.000đ. Ảnh về chính diện, còn góc chính diện và kích thước chung. Nhãn SKU ở đầu là nội dung mẫu |
| Đổi lại | Bấm Đen mờ | Giá về 1.450.000đ và có lại góc 45°. Chọn Bạc rồi bấm thử gọng để mở phòng thử với màu đã chọn |

## 5. S2 · Giữ mẫu và đặt lịch

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Nội dung sẵn | Mở với Bạc rồi đóng và mở với Đen mờ | Ghi chú có tên sản phẩm và màu đang chọn, sửa được. Đóng mà chưa gửi sẽ bỏ nội dung sửa |
| Đổi loại | Chọn đặt lịch, sau đó chuyển sang hỏi mua | Ngày hẹn xuất hiện và bắt buộc khi đặt lịch. Hỏi mua ẩn ngày |
| Lỗi | Gửi trống, điền tên và số 123 rồi thử đặt lịch không ngày | Trình duyệt lần lượt nhắc trường thiếu, số sai hoặc ngày trống. Giữ hộp để sửa |
| Thành công | Nhập “Khách thử”, 0900000123, chọn ngày nếu đặt lịch và gửi | Hộp đóng, thông báo hiện mã APT. Yêu cầu được lưu cục bộ ở trạng thái chờ |

## 6. Kiểm tra trước khi duyệt

- [ ] Đổi màu khi đang ở góc ảnh không có trên màu mới.
- [ ] Thử cả hai loại yêu cầu, đóng bỏ, nhập lỗi và gửi thành công.
- [ ] Thu hẹp cửa sổ, kiểm tra ảnh, giá, thông số và nút gửi không che nhau.
