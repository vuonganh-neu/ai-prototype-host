# 09 · Tổng quan cửa hàng

Mốc thiết kế `v1-shared-layout`.

Đọc nhanh doanh số, công nợ và việc cần xử lý. Các chỉ số dùng số liệu mẫu cố định.

## 1. Mở nhanh để thử

- [Mở màn 09](index.html) · Đối chiếu doanh số với thực thu và phần còn lại.
- Bấm dòng **ORD-2611-001**, quay lại rồi thử một dòng Lab.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Chỉ số và lối tắt | Mở tổng quan | Chọn thao tác đầu trang |
| S1 | Danh sách tóm tắt | Cuộn xuống dưới chỉ số | Chọn dòng hoặc nút từng khối |

## 3. S0 · Chỉ số và lối tắt

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Tiền | Đọc ba số tiền | Doanh số 7.380.000đ gồm thực thu 4.800.000đ và công nợ 2.580.000đ |
| Công việc | Đọc thẻ Lab và tồn thấp | Ba phiếu Lab có một bộ đạt QC 4/4. Cảnh báo 5 SKU kèm thông tin lịch chờ |
| Bắt đầu xử lý | Thử **+ Đo mắt mới**, **Bảng Lab & QC**, **+ Tạo đơn POS** | Mở lần lượt màn đo mắt, bảng gia công và bán hàng. Sau mỗi lượt dùng Quay lại |

## 4. S1 · Danh sách tóm tắt

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đơn hàng | Bấm một dòng đơn rồi thử **Xem tất cả** | Cả hai mở danh sách quản lý đơn. Muốn xem chi tiết cần chọn đơn tại đó |
| Gia công | Chọn dòng Lab rồi thử **Mở Kanban** | Cả hai đưa đến bảng Lab. Không tự bật phiếu chi tiết |
| Kho | Bấm **Mở Kho hàng** | Đến quản lý kho. Khi quay lại, thẻ cảnh báo vẫn dùng số liệu mẫu |

## 5. Kiểm tra trước khi duyệt

- [ ] Đọc được số tiền và nhãn khi thu hẹp cửa sổ.
- [ ] Thử cả sáu nút và hai loại dòng có thể bấm.
- [ ] Quay lại và xác định được khối vừa thao tác.
