# 15 · Lịch hẹn và yêu cầu từ website

Mốc thiết kế `v1-shared-layout`.

Xử lý từng dòng ngay trên bảng. Xác nhận, hoàn tất và hủy được lưu trong trình duyệt. Dùng phiên riêng tư mới cho nhánh hủy nếu đã hoàn tất cả hai mẫu.

## 1. Mở nhanh để thử

- [Mở màn 15](index.html) · Tìm **APT-20261119-002** để thử xác nhận yêu cầu.
- Tìm **APT-20261119-001** để thử hoàn tất lịch đã xác nhận.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Bộ lọc | Mở trang | Chọn dòng còn thao tác |
| S1 | Chờ xác nhận | Chọn yêu cầu 002 | Xác nhận hoặc Hủy |
| S2 | Đã xác nhận | Dùng lịch 001 hoặc yêu cầu vừa xác nhận | Hoàn tất hoặc Hủy |

## 3. S0 · Bộ lọc

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Loại | Đổi giữa Lịch đo mắt và Yêu cầu tư vấn / giữ mẫu | Mẫu 001 là lịch có giờ, 002 là yêu cầu. Khi thiếu thời gian bảng hiển thị dấu gạch |
| Trạng thái | Chọn Lịch đo mắt và Chờ xác nhận, thử thêm zzz | Không còn dòng phù hợp. Xóa từ khóa, trả về Mọi trạng thái và Tất cả loại |

## 4. S1 · Chờ xác nhận

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Ghi chú nháp | Gõ “Gọi lại lúc 15h”, đổi bộ lọc rồi quay lại | Ghi chú chưa được lưu khi bảng vẽ lại. Nhập lại trước khi xác nhận |
| Xác nhận | Nhập ghi chú, bấm **Xác nhận (Zalo)** | Dòng chuyển sang Đã xác nhận, giữ ghi chú, thay nút bằng Hoàn tất. Nếu đang lọc chờ, tìm lại ở nhóm mới. Không cần nhận tin thật |

## 5. S2 · Đã xác nhận

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Hoàn tất | Bấm Hoàn tất rồi lọc COMPLETED | Dòng còn thông tin lịch nhưng mất ô ghi chú và nhóm nút |
| Hủy | Trên dòng chờ hoặc đã xác nhận, nhập lý do và bấm Hủy | Chuyển ngay sang Đã hủy. Lọc CANCELLED để xem lại. Không có thao tác mở lại trên dòng |

## 6. Kiểm tra trước khi duyệt

- [ ] Thử lọc kết hợp và đưa bảng về đủ dòng.
- [ ] Kiểm tra ghi chú trước và sau khi xác nhận, tải lại xem trạng thái cuối.
- [ ] Ở khung hẹp tìm được nút đúng dòng trước khi bấm Hủy.
