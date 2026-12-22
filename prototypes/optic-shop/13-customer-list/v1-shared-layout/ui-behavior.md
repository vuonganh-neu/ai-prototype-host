# 13 · Danh sách khách hàng

Mốc thiết kế `v1-shared-layout`.

Tìm khách đã có hoặc lập hồ sơ mới. Những khách tạo thành công được giữ trong trình duyệt.

## 1. Mở nhanh để thử

- [Mở màn 13](index.html) · Tìm **0912345678** rồi chọn **SILVER** để thử kết quả rỗng.
- Xóa tìm kiếm, chọn Tất cả hạng và bấm **+ Thêm khách hàng**.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Danh sách và hạng | Mở trang | Bấm dòng để xem hồ sơ hoặc thêm mới |
| S1 | Thêm khách | Bấm **+ Thêm khách hàng** | Hủy, ×, Esc, nền hoặc lưu |
| S2 | Khách vừa tạo | Lưu tên và số 0900000123 | Chọn dòng mới hoặc tìm theo số |

## 3. S0 · Danh sách và hạng

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Tìm | Thử lần lượt KH-0001, Minh Anh và 0912345678 | Cùng tìm được khách GOLD. Xóa ô để trả về danh sách |
| Kết hợp | Giữ KH-0001, thử SILVER rồi GOLD | Dòng biến mất rồi hiện lại. Chọn NEW khi muốn xem khách vừa thêm |
| Xem hồ sơ | Chọn một dòng rồi quay lại | Mở hồ sơ 360°. Danh sách ban đầu chỉ có một trang mẫu |

## 4. S1 · Thêm khách

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thiếu dữ liệu | Gửi khi trống, điền tên “Khách thử” rồi gửi lần nữa | Trình duyệt lần lượt yêu cầu tên và điện thoại |
| Sai định dạng | Nhập 123 và email abc, bấm **Lưu khách hàng** | Sửa email thành a@example.com hoặc xóa. Gửi lại thấy **Kiểm tra số điện thoại.** Số cần 10 chữ số bắt đầu bằng 0 |
| Bỏ nhập | Điền địa chỉ rồi Hủy, mở lại | Biểu mẫu mới trống, danh sách chưa thêm khách |

## 5. S2 · Khách vừa tạo

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thành công | Lưu với email và địa chỉ để trống | Ngăn đóng, dòng cuối có mã KH mới, hạng NEW và Zalo chưa liên kết |
| Mở lại | Tải lại, tìm số vừa nhập rồi chọn dòng | Hồ sơ rút gọn có tên, mã và số. Dùng Quay lại danh sách để tiếp tục |

## 6. Kiểm tra trước khi duyệt

- [ ] Thử cả lỗi trình duyệt và thông báo riêng về số điện thoại.
- [ ] Phân biệt đóng không lưu và lưu thành công.
- [ ] Trên màn hẹp kiểm tra tên dài, cột ghi chú và nút lưu.
