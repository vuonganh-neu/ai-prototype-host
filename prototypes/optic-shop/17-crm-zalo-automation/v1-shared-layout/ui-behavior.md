# 17 · Chăm sóc tự động và nhật ký Zalo

Mốc thiết kế `v1-shared-layout`.

Thử bật tắt từng kịch bản và xử lý một lần gửi lỗi. Đây là mô phỏng, không gửi tin cho khách.

## 1. Mở nhanh để thử

- [Mở màn 17](index.html) · Bấm **Đang bật** trên kịch bản hỏi thăm sau 7 ngày.
- Tìm dòng **Lỗi / Chưa liên kết** trước khi thử **Gửi lại**.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Kịch bản | Mở trang | Bấm lại để khôi phục |
| S1 | Nhật ký gửi | Cuộn đến bảng hai dòng | Gửi lại trên dòng lỗi |

## 3. S0 · Kịch bản

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đọc mẫu | So sánh hỏi thăm sau 7 ngày với nhắc tái khám 180 ngày | Tên, thời điểm, kênh và lời nhắn riêng cho từng kịch bản. Biến tên khách còn ở dạng mẫu |
| Tắt | Bấm nút đầu tiên bằng chuột hoặc phím cách | Chữ chuyển sang Đang tắt, nút mất màu nhấn. Ba kịch bản khác không thay đổi |
| Bật lại | Tải lại rồi bật kịch bản vừa tắt | Trạng thái được nhớ, nút trở về Đang bật. Thao tác không tự tạo thêm dòng nhật ký |

## 4. S1 · Nhật ký gửi

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Đối chiếu | So dòng đã gửi và dòng lỗi | Chỉ dòng lỗi có nút Gửi lại |
| Thành công | Bấm Gửi lại một lần | Nhãn chuyển thành Đã gửi, nút ẩn. Số dòng giữ nguyên |
| Thử lại từ đầu | Tải lại rồi mở phiên riêng tư mới chưa dùng | Phiên cũ nhớ kết quả. Phiên mới có lại lỗi mẫu. Không có nhánh gửi lại thất bại |

## 5. Kiểm tra trước khi duyệt

- [ ] Kiểm tra từng nút bật tắt độc lập bằng bàn phím.
- [ ] Phân biệt trạng thái kịch bản với kết quả gửi tin.
- [ ] Thu hẹp trang và đọc hết lời nhắn, nhãn lỗi và nút xử lý.
