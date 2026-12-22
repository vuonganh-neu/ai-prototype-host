# 08 · Khung quản trị

Mốc thiết kế `v1-shared-layout`.

Vùng làm việc ở giữa để trống có chủ đích. Các thao tác nằm trên thanh đầu trang và menu bên.

## 1. Mở nhanh để thử

- [Mở màn 08](index.html) · Thu menu rồi tải lại.
- Dùng Ctrl+K hoặc ⌘K, nhập **Minh**, thử tiếp **zzz**.
- Chọn vai trò Lab rồi quay lại xem menu rút gọn.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Điều hướng | Mở trang | Chọn mục đến |
| S1 | Vai trò | Đổi lựa chọn ở đầu trang | Trở về màn 08 và chọn lại Chủ cửa hàng |
| S2 | Tìm toàn cục | Bấm tìm kiếm hoặc Ctrl+K / ⌘K | Esc, bấm nền hoặc chọn kết quả |
| S3 | Hàng đợi Zalo | Bấm nút Zalo | Đóng bằng ×, nền hoặc Esc |

## 3. S0 · Điều hướng

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Menu rộng | Thu rồi mở lại thanh bên | Diện tích nội dung thay đổi. Trạng thái thu được nhớ khi tải lại |
| Màn hẹp | Thu cửa sổ đến khi xuất hiện nút menu, bấm hai lần | Menu mở và đóng. Thử chọn một mục khi đang mở |
| Tạo đơn | Bấm nút tạo đơn đầu trang | Chuyển đến POS. Quay lại để tiếp tục thử |

## 4. S1 · Vai trò

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thu ngân và đo mắt | Lần lượt chọn hai vai trò | Thu ngân vào POS, người đo vào Đo mắt. So sánh các mục kho và Lab khi trở về khung |
| Lab | Chọn kỹ thuật viên Lab | Vào Lab. Trên khung chỉ còn tổng quan, Lab, kho và bảo hành |
| Chủ cửa hàng | Chọn lại vai trò chủ | Mở tổng quan và khôi phục menu đầy đủ. Tải lại để xem vai trò đã lưu |

## 5. S2 · Tìm toàn cục

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Lọc | Gõ Minh, đổi thành zzz rồi xóa | Danh sách thu hẹp, trống rồi hiện lại. Gõ khác hoa thường vẫn tìm thấy |
| Đi đến kết quả | Thử một khách, đơn, phiếu Lab và sản phẩm | Khách mở hồ sơ tương ứng. Ba loại còn lại mở màn quản lý tương ứng |

## 6. S3 · Hàng đợi Zalo

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thử gửi lại | Bấm gửi lại trên dòng có nút | Nút đổi thành **Đã gửi lại** và bị khóa. Các dòng khác giữ nguyên |
| Mở lại | Đóng rồi mở ngăn lần nữa | Nội dung mẫu được tạo lại. Không có tin thật được gửi |

## 7. Kiểm tra trước khi duyệt

- [ ] Đổi vai trò và kiểm tra điểm đến, menu, ảnh đại diện.
- [ ] Kiểm tra tìm kiếm rỗng, Esc và tiêu điểm sau khi đóng.
- [ ] Thử cả menu thu và menu điện thoại.
