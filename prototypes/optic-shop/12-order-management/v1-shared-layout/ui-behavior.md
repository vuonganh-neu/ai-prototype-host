# 12 · Quản lý đơn hàng và thanh toán

Mốc thiết kế `v1-shared-layout`.

Theo dõi số đã thu, còn lại và thử ghi giao dịch. Dùng cửa sổ riêng tư mới nếu muốn trở về số dư mẫu sau khi ghi.

## 1. Mở nhanh để thử

- [Mở màn 12](index.html) · Tìm **ORD-2611-001** và bấm dòng đơn.
- Mở **ORD-2611-003** để thấy lựa chọn hoàn tiền ngay từ đầu.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Danh sách | Mở trang | Bấm đơn mẫu |
| S1 | Chi tiết và thu tiền | Chọn đơn 001 | ×, Esc, bấm nền hoặc ghi giao dịch |
| S2 | Hoàn tiền | Chuyển loại sang Hoàn tiền trên đơn 001 | Đổi về Thu thêm hoặc ghi |

## 3. S0 · Danh sách

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Lọc | Chọn Đã xác nhận rồi tìm 001 | Còn đơn đầu. Giữ từ khóa và đổi sang Hoàn tất để thấy bảng trống. Xóa từ khóa rồi chọn Tất cả |
| Chờ nhập | Chọn Chờ nhập hàng | Mẫu ban đầu không có đơn nhóm này. Hai mũi tên phân trang ở trang duy nhất bị khóa |
| Đơn bổ sung | Nếu có dòng vừa tạo từ POS, bấm thử | Dòng bổ sung chỉ hiển thị tổng và số đã thu. Dùng ba đơn mẫu để mở chi tiết |

## 4. S1 · Chi tiết và thu tiền

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đọc số dư | So sánh bảng và ngăn chi tiết | Đơn 2.950.000đ đã thu 1.500.000đ. Ô tất toán điền sẵn 1.450.000đ |
| Sửa rồi bỏ | Chọn Đặt cọc, đổi tiền rồi đóng và mở lại | Số tiền về mức còn phải thu. Chưa có giao dịch mới |
| Số tiền lỗi | Nhập 0 rồi bấm **Ghi nhận giao dịch** | Thông báo kiểm tra tiền và lý do. Ngăn còn mở để sửa |
| Thu từng phần | Chọn Thu thêm, Chuyển khoản, nhập 500000 và ghi | Báo đã ghi nhận, đóng ngăn. Đã thu tăng lên 2.000.000đ, còn 950.000đ |
| Tất toán | Mở lại, chọn Tất toán, Tiền mặt, giữ số còn lại và ghi | Còn lại về 0. Trạng thái đơn không tự đổi thành Hoàn tất |

## 5. S2 · Hoàn tiền

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thiếu lý do | Nhập 50000, bỏ trống ô **Lý do hoàn tiền** ngay sau số tiền và ghi | Bị chặn. Đổi sang thu để thấy ô lý do ẩn đi |
| Hoàn thành | Chọn lại hoàn tiền, điền “Khách đổi mẫu” và ghi | Đã thu giảm 50.000đ, còn lại tăng tương ứng. Tải lại kiểm tra số dư. Nhãn dành cho chủ chưa có bước xin duyệt riêng |

## 6. Kiểm tra trước khi duyệt

- [ ] Đối chiếu số dư sau thu, tất toán và hoàn.
- [ ] Thử Esc khi đang nhập, kiểm tra không ghi nhầm.
- [ ] Thu hẹp cửa sổ, kiểm tra các cột tiền và thao tác cuối ngăn.
