# 06 · Tra cứu đơn và Sổ Kính cá nhân

Mốc thiết kế `v3-shared-layout`.

Dùng bộ chọn hồ sơ trên thanh demo hoặc mở trực tiếp từng tình huống. Đơn hàng và Sổ Kính là hai vùng riêng của cùng hồ sơ.

## 1. Mở nhanh để thử

- [Mở màn 06](index.html) · [Chưa xác thực](index.html?c=out) · [Lan có nhiều đơn](index.html?c=lan) · [Khoa ít đơn](index.html?c=khoa) · [Nam chưa có đơn](index.html?c=nam).
- [Sổ Kính của Lan](index.html?c=lan&tab=eyebook) · [Ít lần đo](index.html?c=khoa&tab=eyebook) · [Sổ trống](index.html?c=nam&tab=eyebook).

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Truy cập | Chọn Chưa xác thực | Bấm Giả lập đã xác thực hoặc chọn khách |
| S1 | Danh sách đơn | Chọn Lan | Mở chi tiết hoặc chuyển sang Sổ Kính |
| S2 | Chi tiết đơn | Chọn một thẻ đơn | ×, nền, Esc hoặc sang Sổ Kính |
| S3 | Sổ Kính | Mở sổ của Lan | Đổi khoảng, lọc nguồn hoặc về đơn hàng |

## 3. S0 · Truy cập

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chưa đăng nhập | Mở [lối vào Sổ Kính](index.html?c=out&tab=eyebook) | Hiện lời mời xác thực thay dữ liệu cá nhân. Bấm nút giả lập để vào đúng vùng với Nguyễn Thị Lan |
| Đã vào | Đổi từ Lan sang Khoa | Tên, chữ đại diện, số che và nhãn Zalo đổi từ đã liên kết sang chưa liên kết. Đăng xuất để về bước xác thực |
| Khách mới | Mở cả hai liên kết của Nam | Đơn và sổ có lời nhắc rỗng riêng. Nút đặt lịch chỉ hiện thông báo chuyển màn minh họa |

## 4. S1 · Danh sách đơn

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Phân nhóm | Chọn Đang gia công, Sẵn sàng nhận, Đã giao và Bảo hành | So số lượng, nhãn, ngày hẹn hoặc tình trạng bảo hành. Danh sách chia theo tháng |
| Tìm và lọc | Gõ 031 hoặc Titan, bật **Chỉ đơn còn phải thanh toán** | Tìm theo mã hoặc mặt hàng kết hợp nhóm và số còn nợ. Thử 018 ở nhóm gia công với lọc nợ để loại đơn đã trả đủ |
| Không khớp | Gõ zzz rồi bấm nút bỏ lọc | Khác khách mới, vẫn có công cụ lọc. Trở lại Tất cả, bỏ lọc nợ và xóa chữ |
| Danh sách dài | Đảo thứ tự ngày rồi bấm xem thêm đến cuối | Mỗi lượt thêm tối đa 6 đơn, cuối danh sách có tổng. Đổi điều kiện trở về lượt đầu |

## 5. S2 · Chi tiết đơn

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đang gia công | Mở ORD-20261203-031 | Đối chiếu số lượng, thành tiền, tổng 5.810.000đ, đã trả 2.900.000đ. Sáu mốc phân biệt đã qua, đang cắt mài và chưa đến |
| Sẵn sàng | So đơn kết thúc bằng 044 và 009 | Cùng có thông tin nhận kính và hạn giữ. Chỉ 044 còn nhắc thanh toán khi nhận |
| Đã giao và bảo hành | So đơn đã giao với ORD-20261018-027 | Đơn có bảo hành hiện hạn. Phiếu BH-0412 còn có lỗi lỏng ốc bản lề phải, trạng thái đang sửa và ngày hẹn |
| Rời chi tiết | Mở lại rồi bấm sang Sổ Kính | Ngăn đóng, cuộn về đầu vùng sổ. Đóng bằng Esc chỉ trở về danh sách |

## 6. S3 · Sổ Kính

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Biểu đồ | Đổi giữa toàn bộ, hai năm và một năm | Đồ thị so độ lớn SPH mắt phải và trái theo ngày. Đổi khoảng chỉ thay biểu đồ. Với ít dữ liệu, quan sát vị trí điểm đơn hoặc thông báo thiếu dữ liệu |
| Bộ kính | Đọc từng thẻ | So gọng, tròng, ngày mua, trạng thái và hạn bảo hành nếu có. Phân biệt đơn gần đây với kính đã giao |
| Lịch sử đo | Đổi nguồn trong tiệm và bên ngoài, thử trên Khoa | Danh sách và tổng thay theo nguồn. Khi không có lần đo phù hợp hiện lời nhắc. Khoảng biểu đồ không đổi |
| Xem thêm | Trên Lan chọn mọi nguồn và mở thêm từng lượt | Mỗi lượt thêm tối đa 3 lần đo. So hai mắt, trục, PD, ghi chú và mức tăng giảm của mắt phải so với lần trước. Lần đầu có nhãn riêng |

## 7. Kiểm tra trước khi duyệt

- [x] Phân biệt chưa xác thực, khách trống và lọc không khớp.
- [x] Thử đơn có nợ, đã trả đủ, bảo hành và đóng ngăn bằng bàn phím.
- [x] Đổi độ rộng quanh 640 và 1024 px, kiểm tra nhãn biểu đồ, hai mắt và nút xem thêm.
