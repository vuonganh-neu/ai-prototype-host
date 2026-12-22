# 24 · Đặt lịch và hỏi mua

Mốc thiết kế `v1-shared-layout`.

Khách có thể hẹn giờ đến tiệm hoặc chỉ yêu cầu tư vấn. Mỗi lần gửi thành công tạo một mã mẫu mới lưu trong trình duyệt.

## 1. Mở nhanh để thử

- [Mở màn 24](index.html) · Chuyển loại yêu cầu hai lần để thử ẩn và hiện lịch.
- Nhập “Khách thử” và **0900000123** để đi theo luồng thành công.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Chọn nhu cầu | Mở biểu mẫu | Điền thông tin |
| S1 | Kiểm tra đầu vào | Bấm **Xác nhận gửi yêu cầu** | Sửa tại chỗ rồi gửi lại |
| S2 | Đã ghi nhận | Gửi hợp lệ | Tra cứu hoặc Gửi yêu cầu khác |

## 3. S0 · Chọn nhu cầu

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đến tiệm | Giữ loại đo mắt / bảo hành | Ngày ban đầu là ngày mai. Khung mặc định 10:00 – 11:30, có thể chọn từ sáng đến tối |
| Tư vấn từ xa | Đổi sang giữ mẫu / tư vấn | Ngày và giờ cùng ẩn. Nội dung còn sửa được, thử ghi “Giữ gọng màu bạc”. Gửi loại này không kèm giờ |
| Đổi ý | Chọn lại lịch tại tiệm | Ngày và giờ hiện lại. Kiểm tra tên, số và nội dung đã gõ vẫn còn |

## 4. S1 · Kiểm tra đầu vào

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thiếu liên hệ | Giữ ngày hợp lệ, để trống tên và số hoặc chỉ nhập khoảng trắng ở tên | Thông báo kiểm tra họ tên và số điện thoại. Chữ gợi ý không phải dữ liệu đã điền |
| Số sai | Nhập tên, thử 123 hoặc 10 số bắt đầu bằng 1 | Trình duyệt yêu cầu đúng định dạng. Sửa thành 10 chữ số bắt đầu bằng 0 |
| Ngày sai | Trong chế độ đến tiệm, xóa ngày hoặc thử chọn hôm qua | Ngày bắt buộc và không sớm hơn hôm nay. Chọn ngày mai và khung cuối ngày để tiếp tục |

## 5. S2 · Đã ghi nhận

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Kết quả | Ghi lại mã APT khi biểu mẫu biến mất | Thẻ xác nhận thay chỗ biểu mẫu. Yêu cầu ở trạng thái chờ, chưa xác nhận giờ |
| Tra cứu | Bấm **Tra cứu yêu cầu** | Trang đích điền sẵn mã. Nhập đúng số vừa gửi để xem lại |
| Gửi tiếp | Ở thẻ thành công bấm **Gửi yêu cầu khác** | Thẻ biến mất, biểu mẫu trở về giá trị ban đầu trong mẫu. Kiểm tra lại ngày trước khi gửi vì ngày sau đặt lại có thể đã cũ |

## 6. Kiểm tra trước khi duyệt

- [ ] Thử cả hai loại, ngày thiếu và số sai.
- [ ] Đọc và sao chép được mã trên điện thoại.
- [ ] Gửi thêm lần nữa và phân biệt hai mã.
