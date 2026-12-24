# 03 · Kho hàng và giao dịch kho

Mốc thiết kế `v5-tablet-slip`.

Theo dõi tồn theo mã, biến thể và dải độ. Dữ liệu đã ghi được giữ khi tải lại. Dùng **Reset** trên thanh demo giữa các ví dụ cần số ban đầu. Thao tác này xóa thay đổi kho mẫu và đưa vai trò về Chủ cửa hàng.

## 1. Mở nhanh để thử

- [Mở màn 03](index.html) · Tìm **GK-TIT-018**, mở chi tiết ba màu để thử xuất vượt tồn.
- Tìm **LNS-ESS-160-ROCK** để thử năm dải độ hoặc **TR-KSC-159** để xem tròng chưa có dải.
- Chọn **Lập phiếu kho** để thử từ đầu, dùng **GK-MET-114** cho hàng không có biến thể.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Tồn kho hiện tại | Mở trang | Mở dòng, lập phiếu hoặc đổi thẻ |
| S1 | Phiếu nháp | Lập phiếu kho hoặc thao tác từ dòng tồn | Xem lại, Hủy phiếu hoặc Esc |
| S2 | Tròng và dải độ | Mở LNS-ESS-160-ROCK ở bảng tồn | Thu gọn để quay lại bảng tổng |
| S3 | Nhập, xuất và kiểm kê | Chọn loại trước khi nhập số | Sửa dòng lỗi hoặc chuyển qua xem lại |
| S4 | Xem lại và ghi sổ | Bấm **Kiểm tra & xem lại phiếu** khi đủ dữ liệu | Quay lại sửa hoặc Xác nhận ghi sổ |
| S5 | Sổ, phiếu và in | Chọn Sổ giao dịch kho hoặc Phiếu kho | Xem, đóng bằng Esc hoặc đổi thẻ |

## 3. S0 · Tồn kho hiện tại

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Tổng và chi tiết | Mở GK-TIT-018 | Tổng 5 chiếc gồm Đen mờ 3, Bạc 2 và Vàng hồng 0. Dòng con hết hàng dù mã cha còn hàng |
| Mở nhiều mã | Bấm Mở rộng tất cả rồi Thu gọn tất cả | So sánh các màu và dải ngay dưới mã cha, sau đó trở về bảng tóm tắt |
| Lọc tồn | Chọn Gọng và Sắp hết / hết hàng, thử GK-TR9-055 | Tổng 2 thấp hơn định mức 5. Đổi sang Hết hàng để loại mã này. Bỏ nhóm, tìm KM-URB-312 để thấy mã tổng 0 |
| Thu hẹp | Bật Chỉ mã có biến thể / dải độ, tìm GK-MET-114 rồi xóa chữ | Mã đơn không thuộc nhóm. Tắt lọc, chuyển trang 2 rồi gõ lại để thấy phân trang về đầu. Mỗi trang tối đa 8 mã |
| Quyền | Đổi giữa Chủ, KTV Lab, Thu ngân và người đo mắt | Chủ được ghi và xem giá vốn. Lab được ghi nhưng ẩn vốn. Hai vai trò còn lại thấy lời nhắc chỉ xem, nút lập phiếu bị khóa. Chọn lại Chủ |

## 4. S1 · Phiếu nháp

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Chọn hàng | Mở phiếu mới, lọc nhóm rồi tìm mã | Bộ chọn mở ở dòng đầu. Mã đơn chuyển sang nhập số, mã có nhiều lựa chọn cần chỉ rõ màu hoặc size. Mở từ dòng con để điền sẵn lựa chọn |
| iPad 768 px | Mở phiếu nhập hoặc xuất, chọn GK-TIT-018 và biến thể còn tồn rồi nhập 1 | Ô số lượng nhận focus. Tên hàng, biến thể, tồn và nút thêm dòng vẫn nằm trọn trong ngăn phiếu. Có thể cuộn dọc để xem tiếp |
| Đổi loại | Điền số rồi đổi Nhập kho sang Xuất kho hoặc Điều chỉnh | Lý do và nhãn chứng từ đổi, số lượng bị xóa. Đổi riêng lý do cũng cần nhập lại số |
| Nhiều dòng | Thêm một dòng cùng mã và cùng màu, điền số cả hai | Báo trùng. Đổi màu dòng hai hoặc xóa dòng đó. Thử xem lại khi còn dòng trống để thấy tổng hợp vị trí thiếu |
| Bỏ nháp | Nhập số cho hàng đã chọn rồi Hủy phiếu | Có xác nhận mất dòng đã nhập. Từ chối để tiếp tục, đồng ý để đóng. Esc đóng bộ chọn trước. Bấm nền không bỏ phiếu đã chọn hàng |

## 5. S2 · Kho tròng

Tìm LNS-ESS-160-ROCK, mở năm dải để đối chiếu số chiếc. Phiếu nhập, xuất và điều chỉnh chung không có nhóm tròng hay liên kết sang 27. Mở Kho tròng kính riêng từ nhóm Kho để nhập, rồi kiểm tra lại tổng và sổ ở 03. TR-KSC-159 chưa có dải. Reset 03 chỉ đặt lại dữ liệu riêng của 03. Chọn Reset ở 27 để trả kho tròng về mẫu. Các số liệu minh họa P05 về tròng được thay bằng bộ mẫu P06.

## 6. S3 · Nhập, xuất và kiểm kê

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Nhập | Chọn nhập NCC, nhập GK-MET-114 số 2, có thể thêm mã PO | Tồn từ 9 lên 11. Chọn Khách trả hàng để thử lý do nhập khác. Chưa ghi thì số ngoài bảng chưa đổi |
| Số sai | Để trống, thử 0, số âm hoặc 1,5 | Nhập và xuất cần số nguyên dương. Kiểm kê cho phép số đếm 0 |
| Xuất vượt | Chọn xuất Lab, chọn màu Bạc của GK-TIT-018, nhập 3 | Chỉ còn 2. Bấm **Xuất tối đa** để sửa về 2, dòng cảnh báo sẽ hết hàng nhưng cho xem lại. Màu Vàng hồng tồn 0 không có cách sửa này |
| Hao hụt | Chọn lý do mài hỏng, nhập số trong tồn và bỏ trống ghi chú | Không thể qua bước xem lại đến khi mô tả lý do. Thử nhập “Vỡ phôi khi mài” |
| Điều chỉnh | Chọn tăng hoặc giảm trực tiếp, nhập số dương và ghi chú | Dấu do lựa chọn tăng giảm quyết định. Giảm quá tồn bị chặn |
| Kiểm kê | Với GK-MET-114 ban đầu chọn kiểm kê, ghi lý do rồi nhập 9, sau đó 7 | Đếm bằng tồn báo không chênh lệch. Đếm 7 tạo chênh −2. Nhập 0 để thử giảm hết |

## 7. S4 · Xem lại và ghi sổ

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Rà soát | So tồn trước, chênh, sau, đơn vị, chứng từ và người ghi | Chủ xem giá trị theo vốn, Lab xem số dòng. Quay lại sửa giữ bản nháp |
| Giảm khi điều chỉnh | Dùng ví dụ kiểm kê 7 thay vì 9 | Nút ghi bị khóa tới khi tích xác nhận đã kiểm đếm và đồng ý giảm 2 đơn vị |
| Thành công | Ghi phiếu, ghi nhớ mã trên thông báo | Ngăn đóng, chuyển sang sổ lọc theo phiếu vừa tạo. Mỗi dòng hàng tạo một giao dịch. Về tồn kho kiểm tra đúng mã và dòng con thay đổi |

## 8. S5 · Sổ, phiếu và in

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Sổ giao dịch | Xóa mã lọc sau khi ghi, thử loại, nhóm hàng, thời gian và chỉ biến thể / dải | Mỗi trang tối đa 10 dòng. Tìm mã lạ để thấy rỗng rồi bỏ bộ lọc. Dòng đã ghi chỉ dùng để tra cứu |
| Phiếu kho | Tra cùng mã trong Phiếu kho, thử lọc theo loại | Các dòng cùng phiếu được gom lại. Mỗi trang tối đa 8 phiếu. Bấm Xem để đối chiếu tổng với từng dòng |
| Bản in | Bấm **Xem / In phiếu** trên thông báo hoặc dùng In ở danh sách | Mở bản phiếu. Nút in trong bản phiếu gọi hộp in trình duyệt. Hủy hộp in để quay lại, không cần gửi máy in |

## 9. Kiểm tra trước khi duyệt

- [x] Thử một phiếu nhập, một phiếu xuất và một lần kiểm kê có giảm.
- [x] Đối chiếu mã phiếu giữa tồn, sổ, chi tiết và bản in.
- [x] Thử quyền chỉ xem, sửa lỗi và bỏ nháp.
- [x] Trên màn hẹp kiểm tra cuộn bảng, đơn vị chiếc, vùng xác nhận và nút ghi.

Từ Sổ giao dịch 27, chọn mã phiếu. Mẫu xem và in 03 dùng một dòng cho từng SPH / CYL và bên, số chiếc thay đổi, tồn sau của ô. PO tách khỏi độ. Phiếu cũ không lưu PO riêng sẽ giữ thông tin trong diễn giải.
