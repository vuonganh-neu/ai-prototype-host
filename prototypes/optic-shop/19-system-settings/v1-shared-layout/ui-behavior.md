# 19 · Cài đặt cửa hàng, nhân viên và phân quyền

Mốc thiết kế `v1-shared-layout`.

Ba thẻ có ba phạm vi lưu riêng. Dùng một phiên riêng tư mới để thử khôi phục vì thao tác này bỏ cả ba nhóm cài đặt đã lưu trên trình duyệt.

## 1. Mở nhanh để thử

- [Mở màn 19](index.html) · Sửa tên viết tắt rồi chuyển thẻ trước khi lưu.
- Thêm nhân viên với tên đăng nhập **owner** để xem lỗi trùng.
- Đổi hai dòng quyền và chỉ lưu dòng đầu.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Cửa hàng và logo | Mở trang | Lưu hoặc đổi thẻ |
| S1 | Nhân viên | Chọn thẻ Nhân viên | Thêm, sửa hoặc đổi trạng thái |
| S2 | Biểu mẫu nhân viên | Bấm **+ Thêm nhân viên** | Hủy, ×, Esc hoặc gửi |
| S3 | Ma trận quyền | Chọn Ma trận Phân quyền RBAC | Lưu theo dòng hoặc rời thẻ |

## 3. S0 · Cửa hàng và logo

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Bản nháp | Sửa tên, hotline, địa chỉ, giờ hoặc URL logo rồi đổi thẻ và trở về | Ô nhập về giá trị lần lưu gần nhất. Không hiện xác nhận bỏ nháp |
| Lưu | Thay tên viết tắt và thông tin ngân hàng rồi bấm **Lưu thông tin cửa hàng** | Báo đã lưu. Tải lại để kiểm tra giá trị. Phần đầu trang có thể vẫn mang thương hiệu mẫu |

## 4. S1 · Nhân viên

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Khóa | Bấm Khóa ở một dòng đang hoạt động | Dòng chuyển Đã khóa và nút thành Mở khóa. Bấm lại để phục hồi |
| Sửa | Bấm Sửa, kiểm tra tên, tài khoản, điện thoại và vai trò | Đầu ngăn chuyển sang sửa. Kiểm tra lại số chứng chỉ trước khi lưu vì ô này có thể trống. Hủy để giữ nguyên |

## 5. S2 · Biểu mẫu nhân viên

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Thiếu trường | Gửi trống, sau đó điền tên “NV thử”, tài khoản owner và mật khẩu giả demo123 | Tên và tài khoản bắt buộc. Thu ngân được chọn trước |
| Thiếu vai trò | Bỏ mọi dấu chọn và gửi | Báo **Chọn ít nhất một vai trò.** Ngăn còn mở |
| Trùng tên | Chọn lại một vai trò và gửi với owner | Báo **Tên đăng nhập đã tồn tại.** khi thêm mới |
| Thành công | Đổi thành nv.thu01, chọn thêm vai trò đo mắt, nhập số chứng chỉ mẫu và tạo | Ngăn đóng, bảng thêm nhân viên đang hoạt động với các vai trò đã chọn. Dựa vào dòng trong bảng để kiểm tra thay đổi |

## 6. S3 · Ma trận quyền

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Lưu một phần | Đổi lựa chọn trên hai dòng, chỉ bấm Lưu tại dòng thứ nhất | Báo **Đã lưu phân quyền.** Đổi thẻ rồi trở lại, chỉ dòng đã lưu giữ thay đổi |
| Khôi phục | Trong phiên thử riêng, bấm **Khôi phục dữ liệu mẫu**, tải lại | Quay về thẻ cửa hàng. Kiểm tra cả thông tin, danh sách nhân viên và quyền sau tải lại |

## 7. Kiểm tra trước khi duyệt

- [ ] Kiểm tra bỏ nháp, lưu toàn thẻ và lưu từng dòng.
- [ ] Thử trùng tên, thiếu quyền, thêm mới, sửa và khóa mở.
- [ ] Thu hẹp cửa sổ và kiểm tra nút Lưu luôn khớp dòng đang sửa.
