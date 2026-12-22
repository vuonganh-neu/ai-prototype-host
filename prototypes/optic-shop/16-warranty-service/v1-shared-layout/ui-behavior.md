# 16 · Bảo hành và dịch vụ

Mốc thiết kế `v1-shared-layout`.

Tiếp nhận yêu cầu cho đúng bộ kính rồi đánh dấu đã xử lý. Phiếu mới và kết quả hoàn tất được lưu cục bộ.

## 1. Mở nhanh để thử

- [Mở màn 16](index.html) · Tìm **WRT-001** trong Đang xử lý.
- Chọn **+ Tiếp nhận bảo hành**, đổi từ Nguyễn Minh Anh sang Phạm Đức Huy để thử khách chưa có kính.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Danh sách phiếu | Mở trang | Tiếp nhận hoặc hoàn tất |
| S1 | Tiếp nhận | Bấm nút thêm phiếu | Hủy, ×, Esc, nền hoặc Tạo phiếu |
| S2 | Kết thúc dịch vụ | Bấm Hoàn tất trên phiếu mới | Chọn lại bộ lọc |

## 3. S0 · Danh sách phiếu

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Lọc | Tìm WRT-001, chuyển từ Đang xử lý sang Hoàn tất | Mẫu đang mở biến mất. Xóa từ khóa để thấy phiếu đã xong. Trở về Tất cả |

## 4. S1 · Tiếp nhận

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đổi khách | Chọn Nguyễn Minh Anh rồi Trần Quốc Bảo | Hai bộ kính ban đầu được thay bằng lựa chọn của khách mới. Kiểm tra lại gọng trước khi lưu |
| Thiếu kính | Chọn Phạm Đức Huy, giữ các giá trị khác và gửi | Danh sách kính trống. Báo **Khách chưa có bộ kính.** Form vẫn mở |
| Ràng buộc | Quay về khách có kính, xóa yêu cầu rồi gửi. Điền lại và nhập phí âm | Trình duyệt yêu cầu có nội dung và phí từ 0. Hủy rồi mở lại để lấy giá trị mặc định |
| Tạo thành công | Chọn bộ thứ hai của Minh Anh, giữ phí 0, bấm **Tạo phiếu** | Ngăn đóng, bảng thêm mã WRT mới với ngày hiện tại, khách, gọng, yêu cầu, chính sách và phí. Thử thêm lần nữa với phí 50000 |

## 5. S2 · Kết thúc dịch vụ

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đã xử lý | Ghi lại mã trước khi bấm, lọc Hoàn tất rồi tìm mã | Nút được thay bằng chữ Hoàn tất. Tải lại vẫn giữ kết quả. Không có nút hoàn tác |

## 6. Kiểm tra trước khi duyệt

- [ ] So đúng khách với bộ kính khi đổi lựa chọn.
- [ ] Thử thiếu kính, phí âm, miễn phí và có phí.
- [ ] Trên màn hẹp kiểm tra nội dung yêu cầu dài và nút hoàn tất.
