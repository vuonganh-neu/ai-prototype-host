# 14 · Hồ sơ khách hàng 360°

Mốc thiết kế `v1-shared-layout`.

Đọc lịch sử phục vụ và bắt đầu đo mắt hoặc bán hàng từ hồ sơ. Có hai cách hiển thị tùy nguồn khách.

## 1. Mở nhanh để thử

- [Mở màn 14](index.html) · Xem hồ sơ đầy đủ của Nguyễn Minh Anh.
- Thử [mã thứ hai](index.html?id=CUS-002) và [mã không có mẫu](index.html?id=unknown).
- Để thử hồ sơ rút gọn, [thêm khách](../../13-customer-list/v1-shared-layout/index.html), lưu rồi bấm dòng vừa tạo.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Hồ sơ mẫu | Mở trực tiếp | Cuộn đến lịch sử hoặc chọn tác vụ |
| S1 | Hồ sơ rút gọn | Chọn khách mới thêm | Quay lại danh sách |
| S2 | Tác vụ | Dùng nút đầu hồ sơ | Quay lại bằng trình duyệt |

## 3. S0 · Hồ sơ mẫu

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Nhận diện | Đọc tiêu đề, mã KH-0001, số điện thoại và hạng | Khách GOLD có thông tin liên kết Zalo và các thẻ tổng hợp |
| So sánh chỉ số | Đọc từ chi tiêu sang lần đo, bộ kính và bảo hành | Mẫu có 2.950.000đ, 4 lần đo, 2 bộ kính và 1 phiếu dịch vụ |
| Lịch sử | Cuộn qua 6 sự kiện, tìm ORD-2611-001 | Đọc loại sự kiện, thời điểm và diễn giải. Các mục là nội dung xem tại chỗ |
| Đổi mã | Mở liên kết thứ hai rồi mã lạ | Các mẫu có sẵn lặp lại nội dung Nguyễn Minh Anh. Mã lạ giữ hồ sơ mặc định, không có trang báo lỗi |

## 4. S1 · Hồ sơ rút gọn

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Khách mới | So tên, mã và số với dòng vừa tạo | Chỉ hiện thông tin cơ bản và nút tác vụ. Không gán lịch sử của khách mẫu |

## 5. S2 · Tác vụ

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đo và bán | Lần lượt chọn Đo mắt và Tạo đơn POS | Mở từng màn tương ứng. Có thể thử điều hướng mà không cần hoàn tất đơn hay lần đo |
| Trở về | Bấm nút danh sách trên cả hai dạng hồ sơ | Trở về màn tìm khách |

## 6. Kiểm tra trước khi duyệt

- [ ] Đọc được các số tổng hợp và nội dung dài trên điện thoại.
- [ ] Phân biệt hồ sơ có lịch sử với hồ sơ mới.
- [ ] Thử cả ba lối ra và quay lại.
