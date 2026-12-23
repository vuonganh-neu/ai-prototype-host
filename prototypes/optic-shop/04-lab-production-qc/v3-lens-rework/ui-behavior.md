# 04 · Sản xuất Lab và kiểm tra QC

Mốc thiết kế `v3-lens-rework`.

Theo dõi phiếu từ chuẩn bị đến giao kính. Giờ mẫu là 15:00 ngày 19/11/2026. **Reset** khôi phục phiếu ban đầu, bỏ thay đổi thử. Kiểm tra vai trò hiện tại trước khi thử ngoại lệ QC.

## 1. Mở nhanh để thử

- [Mở màn 04](index.html) · Tìm **JOB-2611-001** ở Cắt mài & Lắp, QC 2/4.
- Dùng **JOB-2611-002** trễ hạn, QC 3/4 để thử chặn giao.
- Dùng **JOB-2611-003** đã đạt 4/4 để thử bàn giao ngay.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Đang sản xuất | Mở trang | Đổi Kanban / Bảng hoặc mở phiếu |
| S1 | Chi tiết và phân công | Bấm thân thẻ hoặc dòng | ×, nền, Esc hoặc chuyển công đoạn |
| S2 | Chuyển bước | Kéo thẻ, bấm ‹ › hoặc chọn đích trong bảng | Thả, xác nhận hoặc Hủy |
| S3 | Cổng QC | Từ 002 ban đầu bấm tiến sang Sẵn sàng giao | Hủy hoặc đáp ứng điều kiện |
| S4 | Trả về và làm lại | Lùi phiếu hoặc kéo về cột trước | Chọn lý do rồi xác nhận hoặc Hủy |
| S5 | Bàn giao và lịch sử | Bấm Bàn giao trên 003 | Hủy hoặc xác nhận rồi xem Đã hoàn thành |

## 3. S0 · Đang sản xuất

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Bảng chỉ số | Đọc số phiếu, trễ hạn, chờ QC và sẵn sàng | Đối chiếu hạn 14:00 của 002 với 17:00 của 001. Bật Chỉ phiếu trễ hạn để cô lập 002 |
| Tìm | Thử mã JOB, ORD, tên, điện thoại, gọng hoặc kỹ thuật viên | Kết hợp với người phụ trách. Thử zzz để xem rỗng, xóa chữ, bỏ lọc trễ và chọn tất cả người phụ trách |
| Bảng | Chọn Bảng, lọc từng công đoạn rồi đổi sắp xếp | So hạn gần nhất, công đoạn và mã mới nhất. Về Tất cả để nhìn đủ phiếu. Dùng danh sách chuyển bước khi khó kéo trên điện thoại |
| Website | Chọn **Website & Sổ Kính** | Mở cửa hàng trực tuyến. Quay lại để tiếp tục thao tác Lab |

## 4. S1 · Chi tiết và phân công

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thông tin | Mở 002 | Có người nhận, liên hệ, gọng, tròng, toa, hạn, ghi chú và dấu Rework. Khi có lịch sử, sự kiện mới nhất nằm trên, tối đa 8 mục |
| Phân công | Đổi kỹ thuật viên trên phiếu đang làm, sau đó bỏ phân công | Thông báo cập nhật. Lọc Chưa phân công để tìm lại phiếu, giao lại rồi bỏ lọc |
| QC tại chỗ | Trong chi tiết tích rồi bỏ một tiêu chí | Bộ đếm và dấu trên thẻ đổi ngay. Đóng ngăn rồi mở lại vẫn giữ lựa chọn. Khi đủ 4 tiêu chí nhãn chuyển trạng thái đạt |

## 5. S2 · Chuyển bước

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Bàn phím | Đưa tiêu điểm tới thẻ Kanban, nhấn Enter rồi Esc. Thử Shift + → và Shift + ← | Enter mở chi tiết. Các tổ hợp mũi tên yêu cầu tiến hoặc lùi, vẫn áp dụng điều kiện xác nhận như khi kéo |
| Liền kề | Chuyển 001 từ cắt mài sang kiểm tra QC | Phiếu đổi cột và báo công đoạn mới. Thả cùng cột không thay đổi. Ở bước đầu không lùi thêm được |
| Nhảy bước | Trả một phiếu về Chờ chuẩn bị, chuyển thẳng tới Cắt mài & Lắp | Hộp liệt kê các bước bỏ qua. Chưa tích xác nhận thì chưa đi tiếp. Hủy để giữ vị trí cũ |
| Vừa nhảy vừa thiếu QC | Từ Chuẩn bị phôi chuyển thẳng tới Sẵn sàng giao khi chưa đủ QC | Hiện cả cảnh báo bỏ bước và yêu cầu QC. Chỉ tích xác nhận nhảy bước vẫn chưa đủ |

## 6. S3 · Cổng QC

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chưa đạt | Dùng vai trò Lab, bỏ một dấu rồi tích lại | Hiện số đã đạt và danh sách còn thiếu. Nút chuyển bị khóa khi chưa đủ. Hủy bỏ những dấu vừa đổi trong hộp này |
| Đủ bốn | Kiểm tra tâm PD, độ, trầy xước và cân chỉnh gọng. Tích đủ rồi chuyển | Phiếu vào Sẵn sàng giao, có thông báo Zalo mô phỏng. Nếu đã đạt 4/4 trước khi tiến từ QC, phiếu đi thẳng |
| Ngoại lệ | Reset, chọn Chủ cửa hàng, mở cổng trên 002. Mở phần cho qua, thử “abc” rồi “Đã kiểm lại” | Lý do cần ít nhất 6 ký tự sau khi bỏ khoảng trắng ngoài. Khi xác nhận, lịch sử ghi số tiêu chí thực đạt và lý do. Lab không thấy lựa chọn này |

## 7. S4 · Trả về và làm lại

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chưa chọn | Lùi 002, để trống lý do | Chưa thể xác nhận. Chọn lệch tâm, trầy, gọng lỏng hoặc nhầm bước, thêm ghi chú nếu cần |
| Trả thông thường | Xác nhận rồi mở lại phiếu | Cả bốn tiêu chí về chưa đạt, lịch sử có đường đi và lý do. Cần kiểm tra lại |
| Hỏng phôi | Chọn **Mài hỏng phôi, cần cắt lại phôi mới** | Chọn OD, OS hoặc cả hai. Bỏ chọn cả hai thì khóa xác nhận. Kiểm tra lượng thay 1 hoặc 2 chiếc, tăng Rework một lần mỗi sự cố. Hủy để tránh thay đổi mẫu |

Thử gãy gọng ở 002 để thấy mã và biến thể, phân biệt lỗi lắp lỏng. Mẫu 003 dùng gọng khách và tròng đặt hãng nên chỉ ghi sự cố, không trừ kho. Số dư Lab mô phỏng theo sản phẩm riêng màn 04, chưa ghi sổ chung 03/27. Khi không đủ lượng thay thế, khóa xác nhận.

## 8. S5 · Bàn giao và lịch sử

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thiếu xác nhận | Chỉ tích Đơn đã thanh toán đủ | Nút vẫn khóa. Tích thêm xác nhận khách đã đeo thử vừa vặn. Bỏ một trong hai để kiểm tra lại |
| Đã giao | Giữ cả hai dấu và xác nhận | Phiếu rời danh sách đang làm. Sang Đã hoàn thành, thử Hôm nay, 7 ngày và Tất cả |
| Xem lại | Mở phiếu vừa giao | Có mốc bàn giao và lịch sử. QC chỉ đọc, không còn điều khiển chuyển bước hoặc giao thêm lần nữa |

## 9. Kiểm tra trước khi duyệt

- [x] Thử kéo, nút và danh sách chuyển bước trên cùng dữ liệu ban đầu.
- [x] Phân biệt QC lưu ngay trong ngăn với bản tạm trong hộp chuyển bước.
- [x] So quyền chủ và Lab, thử trả thường, hỏng phôi và bàn giao.
- [x] Ở khung hẹp kiểm tra đường tới nút xác nhận khi cả hai cảnh báo cùng hiện.

Các bước QC, báo hỏng, quay lại và bàn giao mở ngăn phải. Giữ nguyên điều kiện và thao tác.
