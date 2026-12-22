# 25 · Tra cứu đơn hàng và lịch hẹn

Mốc thiết kế `v1-shared-layout`.

Mỗi lần tra cứu dùng cặp mã và số điện thoại. Mở liên kết chỉ điền mã, chưa hiện thông tin kết quả.

## 1. Mở nhanh để thử

- [Mở màn 25](index.html) · [Mài lắp](index.html?code=ORD-2611-001) · 0912345678.
- [Kiểm tra QC](index.html?code=ORD-2611-002) · 0987654321. [Sẵn sàng giao](index.html?code=ORD-2611-003) · 0901000008.
- [Lịch đã xác nhận](index.html?code=APT-20261119-001) · 0912345678. [Yêu cầu chờ](index.html?code=APT-20261119-002) · 0978223344.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Tra cứu | Mở trang | Bấm **Tra cứu tiến độ** hoặc Enter |
| S1 | Đơn kính | Dùng ba cặp ORD ở trên | Sửa mã và số rồi gửi lại |
| S2 | Lịch và yêu cầu | Dùng cặp APT | Tra mã khác hoặc mở lại trang |

## 3. S0 · Tra cứu

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chưa có kết quả | Mở trực tiếp không kèm mã | Hai ô có chữ gợi ý, chưa có thẻ đơn |
| Sai cặp | Ghép ORD-2611-001 với 0987654321 hoặc gửi trống | Báo không tìm thấy đơn hoặc lịch khớp. Không tiết lộ trường nào đúng. Sửa ngay trên form |
| Khớp | Nhập ord-2611-001 với khoảng trắng hai đầu và số 0912345678 | Mã được bỏ khoảng trắng ngoài và đối chiếu không phân biệt hoa thường |

## 4. S1 · Đơn kính

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đang làm | Tra đơn 001 | Tên khách được che một phần, tổng 2.950.000đ, cọc 1.500.000đ, còn 1.450.000đ. Phiếu JOB-2611-001 ở bước 4/6, có hẹn hoàn tất |
| QC | Tra đơn 002 | Thẻ trước được thay bằng đơn mới, nhấn bước 5 Kiểm tra QC |
| Đã xong | Tra đơn 003 | Đơn Hoàn tất, Lab bước 6 Sẵn sàng giao. So nhãn đơn với bước sản xuất |

## 5. S2 · Lịch và yêu cầu

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Có lịch | Tra APT-20261119-001 | Thẻ gọn có mã, nội dung nhận kính, giờ và trạng thái CONFIRMED thay cho tiến độ Lab |
| Hỏi mua | Tra APT-20261119-002 | Nội dung tư vấn giữ mẫu và PENDING, có thể không có giờ. Nếu đã xử lý trong trình duyệt, trạng thái có thể chuyển sang đã xác nhận, hoàn tất hoặc hủy |
| Xóa kết quả cũ | Đổi một số điện thoại rồi gửi lại | Thông báo không khớp thay hẳn thẻ trước. Chỉ sửa ô mà chưa gửi sẽ chưa đổi kết quả |

## 6. Kiểm tra trước khi duyệt

- [ ] Thử đúng, sai rồi đúng lại mà không tải trang.
- [ ] So sánh ba bước Lab và hai loại APT.
- [ ] Thu hẹp trang và kiểm tra các mốc, mã và tiền còn đọc được.
