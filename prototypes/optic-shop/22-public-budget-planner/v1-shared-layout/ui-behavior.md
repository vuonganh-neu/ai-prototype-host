# 22 · Tư vấn ngân sách trực tuyến

Mốc thiết kế `v1-shared-layout`.

Khách tự thử các tổ hợp gọng và tròng đang công khai, không cần đăng nhập hoặc có sẵn toa.

## 1. Mở nhanh để thử

- [Mở màn 22](index.html) · Thử một lần không nhập độ và một lần nhập SPH −5,00.
- Đặt tối đa thấp hơn tối thiểu rồi sửa lại để phân biệt lỗi với không có gợi ý.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Ngân sách và tiêu chí | Mở trang | Bấm **Gợi ý Combo Gọng + Tròng** sau mỗi thay đổi |
| S1 | Độ và kết quả | Dùng khoảng tiền hợp lệ | Chỉnh điều kiện hoặc chọn phương án |
| S2 | Thử gọng và giữ combo | Chọn một thẻ | Mở phòng thử hoặc hộp liên hệ |

## 3. S0 · Ngân sách và tiêu chí

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Điểm bắt đầu | Nhập từ 1200000 đến 3500000, SPH −2,50, để trống CYL | Có thể xem gợi ý ngay lúc mở. Sau khi sửa ô, bấm gợi ý mới để thay kết quả trước |
| Lỗi khoảng tiền | Đặt tối thiểu 4000000, tối đa 3500000 rồi thử tối thiểu âm | Danh sách được thay bằng lỗi cần 0 ≤ tối thiểu ≤ tối đa. Chỉnh lại ngay trên biểu mẫu |
| Không khớp | Đặt từ 0 đến 100000 rồi gợi ý | Khoảng tiền hợp lệ nhưng không có combo phù hợp. Tăng tối đa lên 3500000 và thử lại |
| Ưu tiên | Đổi dáng mặt, chọn đồng thời lọc ánh sáng xanh và tròng mỏng, bấm lại một tiêu chí | Các nút bật tắt độc lập. So điểm và lý do sau mỗi lần tính lại. Ưu tiên ảnh hưởng xếp hạng, không bắt buộc mọi tiêu chí đều khớp |

## 4. S1 · Độ và kết quả

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chưa biết độ | Xóa cả SPH và CYL, bấm gợi ý | Vẫn có thể xem combo. Với tròng chia dải, lấy giá thấp nhất trong các dải còn hàng |
| Có độ | So SPH −2,50 và −5,00. Với cùng SPH, thử CYL 0,75 rồi −0,75 | Dải tròng phải phù hợp cả hai thông số khi có SPH. Hai dấu CYL được quy về cùng độ âm. Gọng vượt giới hạn độ bị loại |
| Đọc thẻ | So hai thẻ đầu, sau đó cuộn đến cuối | Tối đa sáu phương án, ưu tiên điểm cao rồi giá thấp. Thẻ đầu nổi bật, có tên gọng và tròng, tổng tiền, điểm trên 100 và lý do |
| Tiết kiệm | So giá thẻ cuối với thẻ đầu | Khi có nhiều kết quả và thẻ cuối rẻ hơn thẻ đầu, thẻ cuối mang nhãn Phương án Tiết kiệm. Các thẻ khác được đánh số |

## 5. S2 · Thử gọng và giữ combo

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thử kính | Theo liên kết thử gọng trên thẻ | Phòng thử nhận mã gọng đã chọn. Quay lại để thử phương án khác |
| Yêu cầu | Bấm **Đặt lịch giữ combo** | Nội dung điền tên gọng và tròng của thẻ. Thử sửa, Hủy hoặc Esc rồi mở thẻ khác để xem nội dung mới |
| Chọn loại | Chuyển từ hỏi mua sang lịch hẹn rồi quay lại | Ngày hẹn chỉ hiện và bắt buộc khi đặt lịch |
| Lỗi | Gửi trống rồi nhập tên và số 123, tiếp theo nhập số đúng nhưng bỏ ngày khi đặt lịch | Hộp còn mở và trình duyệt chỉ ra trường cần sửa |
| Gửi được | Dùng tên “Khách thử”, số 0900000123 và chọn ngày nếu cần. Bấm Gửi yêu cầu ngay | Hộp đóng, hiện thông báo kèm mã APT. Danh sách gợi ý vẫn còn |

## 6. Kiểm tra trước khi duyệt

- [ ] Thử đổi ưu tiên, độ và ngân sách độc lập.
- [ ] So tên trên thẻ với nội dung yêu cầu.
- [ ] Trên điện thoại kiểm tra khả năng đọc lý do, đóng hộp và gửi lại sau lỗi.
