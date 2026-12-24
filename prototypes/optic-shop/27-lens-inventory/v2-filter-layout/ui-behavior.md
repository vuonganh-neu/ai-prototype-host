# Kho tròng kính · v2-filter-layout

## 1. Mở nhanh để thử

[Mở tổng quan](index.html) hoặc [Essilor, dải 4](index.html?sku=LNS-ESS-160-ROCK&tier=4). Dữ liệu giả được lưu trên trình duyệt. Reset trả về ca mẫu và xóa giao dịch của riêng màn 27.

## 2. Cây giao diện và cách quay lại

Tìm tên hoặc SKU ở đầu bộ lọc. Với Essilor, dùng Xem dải giá trong Sản phẩm để trở về đúng dòng 01. Dải 4 có giá mẫu 650.000 ₫/đôi và tồn ban đầu 47 chiếc. Ma trận → chọn ô → nhập hoặc kiểm kê trong ngăn phải → xem lại → tích nếu kiểm kê giảm → ghi sổ. Quay lại để sửa, đóng bằng × hoặc Esc rồi xác nhận nếu đã nhập liệu. Tổng quan và Tra theo toa mở lại ma trận khi chọn dải hoặc số chiếc.

## 3. Thao tác và trạng thái

- Essilor dải 4 có 47 chiếc. Đổi sang Hoya và chọn trái/phải. Thử lọc hàng thiếu. Mức riêng ở ô ưu tiên hơn dải, rồi tới sản phẩm. Chọn Nhập khi cần để chỉ bù đơn chờ. Không thể ngừng kinh doanh ô có tồn hay đơn chờ.
- Nhập tròng theo dải, một độ hoặc khoảng -4 đến -2, CYL -1 đến 0 trên Chemi. Thử điền cả bảng, bấm tiêu đề hàng hoặc cột, kéo quét rồi chọn Điền vùng hoặc Nhập lại vùng. Đổi phạm vi hoặc xóa bảng cần xác nhận nếu đã nhập số. Excel chỉ thông báo. Xem lại tổng, quay lại sửa hoặc xác nhận rồi tìm mã phiếu trong Sổ giao dịch.
- Kiểm kê cho phép 0 và bắt buộc lý do. Ô trống giữ nguyên. Số âm hoặc thập phân bị chặn. Chủ và Lab được ghi, các vai trò còn lại chỉ xem.
- Tra theo toa dùng SPH và CYL theo D, quy ước trụ âm. Với toa trụ dương, dùng thông số đã được kỹ thuật viên chuyển dạng và xác nhận. Hai mắt cùng độ cần hai chiếc còn cấp được nếu dùng chung.
- Cần nhập cho phép chọn nhiều dòng. Sửa số thực nhận từng ô, nhập 0 nếu chưa nhận, xem lại và quay lại sửa mà vẫn giữ bản nháp. Chỉ số thực nhận dương được ghi sổ.

## 4. Màn hẹp, bàn phím và lớp phủ

Ma trận tồn cuộn trong bảng, giữ tiêu đề và cột độ. Với bảng kết quả đã phân trang, cuộn dọc qua bảng để đi tiếp trên trang. Trên màn hẹp, có thể cuộn ngang để xem đủ cột. Ở 768 px, mở Lớp phủ và Công năng trong Cần nhập và Tra theo toa để kiểm tra thấy đủ lựa chọn và có thể chọn bằng bàn phím. Tab đến ô, Enter mở chi tiết. Khi nhập dùng mũi tên chuyển ô, Enter tiến một ô.

## 5. Kiểm tra trước khi duyệt

Kiểm tra tổng theo chiếc, hai mắt khác độ, không đếm hàng ngoài kế hoạch, không ghi khi hủy. Mô phỏng không gọi API, sổ cục bộ chưa đồng bộ ứng dụng thật.

KPI toàn kho giữ nguyên khi lọc. Tổng quan sắp theo đơn chờ rồi số thiếu. Bấm số thiếu để lọc Cần nhập, chọn qua nhiều trang. Lọc lại sẽ xóa lựa chọn. Thông tin lớp phủ là mẫu. Ma trận → Lập phiếu kho → Xuất kho → nhập số dương, thử vượt tồn. Kiểm kê nhập số thực đếm để điều chỉnh tăng hoặc giảm. Xem lại theo mẫu 03, đánh dấu xác nhận khi kiểm kê giảm hoặc xuất vào phần giữ mềm. Sổ giao dịch → mã phiếu → xem và in tại 03.

Tổng quan → Độ phủ danh mục gộp mã và bên theo từng SPH × CYL đang kinh doanh trong bộ lọc, kể cả độ nhập khi cần. Tỷ lệ có hàng tính từng ô giữ tồn riêng theo mã, độ và bên. Bộ lọc yêu cầu đủ mọi thuộc tính đã chọn. Trong Chi tiết độ, chọn Lập phiếu. Một ô chỉ hiện số lượng và dự tính sau phiếu. Đổi loại sẽ yêu cầu xác nhận khi có dữ liệu. Phiếu thủ công chặn xuất vượt tồn, kiểm kê giảm cần tick.

Chủ và vai trò kho xem đơn chờ và lịch sử đối chiếu POS / Lab trên đầu trang khi có dữ liệu. Nhật ký không tự thay đổi tồn. Mỗi mắt có mã ô trong đơn đã xác nhận cộng vào nhu cầu mẫu của ô đó. Bỏ qua đơn nháp, đơn hoặc dòng đã hủy, dòng đã giao và bộ Lab đã sẵn sàng giao. Tồn vật lý giữ nguyên khi có đơn chờ. Giữ mềm tối đa bằng lượng sẵn có, phần còn lại có thể cấp. Thử hủy bộ ở 12 để kiểm tra giải phóng. Khi xuất vào phần giữ mềm, đối chiếu mã đơn trên phiếu trước khi xác nhận.

Tổng quan lọc tên, nhãn hàng và bên. Thanh demo → **Thử toa viễn** mở tab Tra theo toa, điền SPH/CYL mẫu và hiển thị kết quả. Để tra toa tự nhập, điền bốn thông số rồi bấm **Tra hai mắt** trong tab. Nhận hàng hoàn lưu loại RETURN_IN cùng số chứng từ nguồn. Các dòng cùng phiếu dùng chung tên nhân viên và thời điểm lập. Sổ giao dịch → mở phiếu trong khung 03 → đóng để giữ nguyên trang và bộ lọc của 27.
