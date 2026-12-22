# 11 · Tư vấn ngân sách tại quầy

Mốc thiết kế `v1-shared-layout`.

Tư vấn khách vãng lai hoặc dùng độ có sẵn của khách. Muốn so hai phương án, giữ nguyên khoảng tiền và chỉ thay một điều kiện mỗi lần.

## 1. Mở nhanh để thử

- [Mở màn 11](index.html) · Giữ khách vãng lai, thử **Gửi Zalo** ngay trên một gợi ý.
- Đổi giữa Nguyễn Minh Anh và Phạm Đức Huy để thấy hai trạng thái thông số.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Khách và toa | Mở danh sách khách | Nhập thủ công hoặc tính gợi ý |
| S1 | Ngân sách và tiêu chí | Mở trang | Bấm **Gợi ý Combo Gọng + Tròng** sau mỗi thay đổi |
| S2 | Độ và kết quả | Dùng khoảng tiền hợp lệ | Chỉnh điều kiện hoặc chọn phương án |
| S3 | Bàn giao phương án | Chọn thẻ kết quả | Gửi đề xuất hoặc mở POS |

## 3. S0 · Khách và toa

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Có mẫu | Chọn Nguyễn Minh Anh hoặc Trần Quốc Bảo | SPH và CYL lấy từ mắt phải của toa mẫu, có thể sửa tiếp |
| Không có toa | Chọn Phạm Đức Huy hoặc trở về khách vãng lai | Hai ô độ được xóa. Đổi khách sau khi nhập thủ công cũng thay hai giá trị |

## 4. S1 · Ngân sách và tiêu chí

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Điểm bắt đầu | Nhập từ 1200000 đến 3500000, SPH −2,50, để trống CYL | Có thể xem gợi ý ngay lúc mở. Sau khi sửa ô, bấm gợi ý mới để thay kết quả trước |
| Lỗi khoảng tiền | Đặt tối thiểu 4000000, tối đa 3500000 rồi thử tối thiểu âm | Danh sách được thay bằng lỗi cần 0 ≤ tối thiểu ≤ tối đa. Chỉnh lại ngay trên biểu mẫu |
| Không khớp | Đặt từ 0 đến 100000 rồi gợi ý | Khoảng tiền hợp lệ nhưng không có combo phù hợp. Tăng tối đa lên 3500000 và thử lại |
| Ưu tiên | Đổi dáng mặt, chọn đồng thời lọc ánh sáng xanh và tròng mỏng, bấm lại một tiêu chí | Các nút bật tắt độc lập. So điểm và lý do sau mỗi lần tính lại. Ưu tiên ảnh hưởng xếp hạng, không bắt buộc mọi tiêu chí đều khớp |

## 5. S2 · Độ và kết quả

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chưa biết độ | Xóa cả SPH và CYL, bấm gợi ý | Vẫn có thể xem combo. Với tròng chia dải, lấy giá thấp nhất trong các dải còn hàng |
| Có độ | So SPH −2,50 và −5,00. Với cùng SPH, thử CYL 0,75 rồi −0,75 | Dải tròng phải phù hợp cả hai thông số khi có SPH. Hai dấu CYL được quy về cùng độ âm. Gọng vượt giới hạn độ bị loại |
| Đọc thẻ | So hai thẻ đầu, sau đó cuộn đến cuối | Tối đa sáu phương án, ưu tiên điểm cao rồi giá thấp. Thẻ đầu nổi bật, có tên gọng và tròng, tổng tiền, điểm trên 100 và lý do |
| Tiết kiệm | So giá thẻ cuối với thẻ đầu | Khi có nhiều kết quả và thẻ cuối rẻ hơn thẻ đầu, thẻ cuối mang nhãn Phương án Tiết kiệm. Các thẻ khác được đánh số |

## 6. S3 · Bàn giao phương án

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thiếu khách | Giữ khách vãng lai rồi bấm Gửi Zalo | Nhắc chọn khách, vẫn giữ danh sách |
| Gửi đề xuất | Chọn khách, tính lại rồi bấm Gửi Zalo | Thông báo đã ghi nhận đề xuất trong mockup. Không phát tin thật |
| Đưa vào giỏ | Ghi lại tên và tổng rồi bấm **Đưa vào giỏ POS** | Mở POS với khách đã chọn và hai dòng gọng, tròng. Giỏ có sẵn được giữ. Dùng giỏ rỗng để so tổng |

## 7. Kiểm tra trước khi duyệt

- [ ] Đổi khách có và không có toa, kiểm tra hai ô độ.
- [ ] Thử lỗi khoảng tiền, rỗng và có kết quả.
- [ ] Kiểm tra nút gửi và nút thêm giỏ trên đúng thẻ ở khung hẹp.
