# 10 · Bán hàng POS

Mốc thiết kế `v2-eyewear`.

Chọn hàng, gắn khách và thử chia tiền mặt với chuyển khoản. Giỏ và khách được nhớ trên trình duyệt. Dùng nút trừ để dọn giỏ trước khi thử ví dụ.

## 1. Mở nhanh để thử

- [Mở màn 10](index.html) · Tìm **DV-CATLAP**, mở chi tiết và thêm hai lần để có hai dịch vụ, tổng 300.000đ.
- Nhập chuyển khoản 100000 rồi xác nhận đơn khi chưa tích xác nhận nhận tiền.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Sản phẩm | Mở trang | Chọn thẻ hoặc dòng để xem rồi thêm |
| S1 | Giỏ và khách | Chọn sản phẩm | Chỉnh số lượng hoặc thanh toán |
| S2 | Tiền và xác nhận | Có ít nhất một dòng | Sửa lỗi hoặc tạo đơn |

## 3. S0 · Sản phẩm

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Tìm | Nhập một phần tên, thương hiệu, SKU hoặc mã vạch. Thử zzz | Danh sách thu hẹp khi gõ. Nếu không có kết quả, vùng hàng trống và nút xem thêm ẩn. Xóa chữ để phục hồi |
| Lọc | Chọn Dịch vụ rồi Trên 2 triệu, trả về Mọi khoảng giá | Nhóm và giá cùng tác động. Thử lần lượt gọng, phôi tròng, kính mát và phụ kiện |
| Trình bày | Đổi Thẻ sang Danh sách gọn, sắp theo tồn, giá hoặc tên | Bảng gọn gồm SKU, sản phẩm, giá và tồn. Bấm dòng để xem trước khi thêm |
| Mở rộng | Chọn Tất cả, bỏ giới hạn giá và cuộn xuống cuối danh sách | Hiện thêm tối đa 9 sản phẩm mỗi lượt. Đổi tìm kiếm, lọc hoặc thứ tự sẽ về 9 đầu |
| Tư vấn | Bấm **Tư vấn Ngân sách AI** | Đến màn chọn combo. Quay lại để tiếp tục giỏ |

## 4. S1 · Giỏ và khách

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Trống | Bấm trừ đến khi hết hàng trong giỏ | Hiện hướng dẫn thêm hàng. Nút xác nhận bị khóa |
| Số lượng | Thêm DV-CATLAP hai lần rồi bấm − và + | Cùng một dòng thay đổi từ 2 xuống 1 rồi về 2. Tải lại vẫn còn giỏ |
| Khách và toa | Chọn Nguyễn Minh Anh, mở danh sách toa, sau đó đổi sang khách khác | Các mã lần đo đổi theo khách. Chọn toa khi thêm bộ. Khi đã có bộ, cần bỏ bộ trước khi đổi khách. Khách không có mẫu chỉ còn lựa chọn này |

## 5. S2 · Tiền và xác nhận

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Giảm giá | Với tổng 300.000đ nhập 10% | Tổng còn 270.000đ. Nhập 51 rồi bấm xác nhận để thấy thông báo kiểm tra chiết khấu và số tiền. Đưa giảm giá về 0 |
| Chia tiền | Nhập tiền mặt 150000 và chuyển khoản 100000 | Còn 50.000đ. Ô xác nhận nhận tiền hiện khi chuyển khoản dương, ẩn khi trả về 0. Số còn lại không hiển thị âm |
| Chưa xác minh | Giữ chuyển khoản dương, bỏ dấu xác nhận rồi gửi | Báo cần xác nhận đã nhận chuyển khoản, giữ nguyên giỏ |
| Tạo đơn | Tích xác nhận và bấm **Xem lại đơn hàng** rồi **Ghi nhận tiền và xác nhận đơn** | Cho phép còn nợ. Thông báo mã ORD, giỏ rỗng, hai ô tiền về 0. Không tự mở hộp in |

## 6. Kiểm tra trước khi duyệt

- [ ] Thử hai cách thêm, xóa dòng cuối và tải lại giỏ.
- [ ] So tổng trước và sau giảm giá, thu thiếu, đủ và vượt.
- [ ] Trên màn hẹp tìm được ô xác minh và nút chốt đơn sau khi thêm nhiều dòng.

## 7. Bộ kính P06

Chọn Nguyễn Minh Anh, Thêm bộ kính, chọn toa RX-2026-014 và hai tròng Chemi. Đổi gọng đen thành nâu để thử chờ nhập. Chọn gọng khách để nhập tình trạng bắt buộc. Tròng đặt hãng hiện chờ hàng. Sửa từng bộ hoặc bỏ bộ, thử hai bộ và một dịch vụ. Dưới cọc 30% hoặc giảm trên 10% cần chủ. Mở màn 12 sau khi tạo để xem đơn. Mẫu tính nửa giá đôi mỗi mắt, chưa giữ hoặc xuất kho, giá chờ DEC-036. Đọc tồn mẫu màn 27 nếu đã lưu. Bấm × hoặc Esc để hủy sửa.

Thử gọng trên mẫu dùng hình minh họa, PD lấy từ toa, không dùng camera. Tìm lớp phủ hoặc hãng để chọn cả hai mắt. Xem lại đơn → Lưu đơn nháp bỏ qua số tiền nhập, chưa giữ kho. Ghi nhận tiền cần kiểm tra chuyển khoản. Mở đơn P06 tại 12 để thu cọc, xem trạng thái và in. Chưa tạo job hay giữ kho thật.

Chi tiết gọng → chọn màu và kích thước → Dùng gọng cho bộ kính. Kiểm tra đúng tên biến thể, giá và hình minh họa. Đóng để bỏ thao tác.

Tìm khách như 02 bằng tên, mã, điện thoại. Chi tiết gọng dùng ảnh minh họa nhiều góc từ 01 và mở phòng thử 23 riêng. Sau khi chọn toa, so giá từng phương án cho cả bộ và tình trạng hai mắt, kể cả khi cần chờ. Thiếu hàng hoặc trùng gọng với đơn chờ chỉ cảnh báo. Khi xác nhận, bộ gia công có việc Lab mô phỏng kể cả khi thiếu. Giữ quy tắc cọc hiện tại.

Khách có RX-2026-014 có thêm toa viễn mẫu. So sánh 4 phương án mỗi trang, tìm kiếm trên toàn danh sách. Các phương án đặt hãng và giá minh họa chỉ dùng thử phân trang, không sinh tồn.
