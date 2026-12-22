# 10 · Bán hàng POS

Mốc thiết kế `v1-shared-layout`.

Chọn hàng, gắn khách và thử chia tiền mặt với chuyển khoản. Giỏ và khách được nhớ trên trình duyệt. Dùng nút trừ để dọn giỏ trước khi thử ví dụ.

## 1. Mở nhanh để thử

- [Mở màn 10](index.html) · Tìm **DV-CATLAP**, bấm hai lần để có hai dịch vụ, tổng 300.000đ.
- Nhập chuyển khoản 100000 rồi xác nhận đơn khi chưa tích xác nhận nhận tiền.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Sản phẩm | Mở trang | Chọn thẻ hoặc dòng để thêm |
| S1 | Giỏ và khách | Chọn sản phẩm | Chỉnh số lượng hoặc thanh toán |
| S2 | Tiền và xác nhận | Có ít nhất một dòng | Sửa lỗi hoặc tạo đơn |

## 3. S0 · Sản phẩm

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Tìm | Nhập một phần tên, thương hiệu, SKU hoặc mã vạch. Thử zzz | Danh sách thu hẹp khi gõ. Nếu không có kết quả, vùng hàng trống và nút xem thêm ẩn. Xóa chữ để phục hồi |
| Lọc | Chọn Dịch vụ rồi Trên 2 triệu, trả về Mọi khoảng giá | Nhóm và giá cùng tác động. Thử lần lượt gọng, phôi tròng, kính mát và phụ kiện |
| Trình bày | Đổi Thẻ sang Danh sách gọn, sắp theo tồn, giá hoặc tên | Bảng gọn gồm SKU, sản phẩm, giá và tồn. Bấm một dòng cũng thêm vào giỏ |
| Mở rộng | Chọn Tất cả, bỏ giới hạn giá và bấm xem thêm | Hiện thêm tối đa 9 sản phẩm mỗi lượt. Đổi tìm kiếm, lọc hoặc thứ tự sẽ về 9 đầu |
| Tư vấn | Bấm **Tư vấn Ngân sách AI** | Đến màn chọn combo. Quay lại để tiếp tục giỏ |

## 4. S1 · Giỏ và khách

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Trống | Bấm trừ đến khi hết hàng trong giỏ | Hiện hướng dẫn thêm hàng. Nút xác nhận bị khóa |
| Số lượng | Thêm DV-CATLAP hai lần rồi bấm − và + | Cùng một dòng thay đổi từ 2 xuống 1 rồi về 2. Tải lại vẫn còn giỏ |
| Khách và toa | Chọn Nguyễn Minh Anh, mở danh sách toa, sau đó đổi sang khách khác | Các mã lần đo đổi theo khách. Lựa chọn đầu trở về tự động lấy toa gần nhất. Khách không có mẫu chỉ còn lựa chọn này |

## 5. S2 · Tiền và xác nhận

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Giảm giá | Với tổng 300.000đ nhập 10% | Tổng còn 270.000đ. Nhập 51 hoặc tiền mặt âm rồi bấm xác nhận để thấy thông báo kiểm tra chiết khấu và số tiền. Đưa giảm giá về 0 |
| Chia tiền | Nhập tiền mặt 150000 và chuyển khoản 100000 | Còn 50.000đ. Ô xác nhận nhận tiền hiện khi chuyển khoản dương, ẩn khi trả về 0. Số còn lại không hiển thị âm |
| Chưa xác minh | Giữ chuyển khoản dương, bỏ dấu xác nhận rồi gửi | Báo cần xác nhận đã nhận chuyển khoản, giữ nguyên giỏ |
| Tạo đơn | Tích xác nhận và bấm **Xác nhận đơn hàng & Xuất hóa đơn** | Cho phép còn nợ. Thông báo mã ORD, giỏ rỗng, hai ô tiền về 0. Không tự mở hộp in |

## 6. Kiểm tra trước khi duyệt

- [ ] Thử hai cách thêm, xóa dòng cuối và tải lại giỏ.
- [ ] So tổng trước và sau giảm giá, thu thiếu, đủ và vượt.
- [ ] Trên màn hẹp tìm được ô xác minh và nút chốt đơn sau khi thêm nhiều dòng.
