# 26 · Trang giới thiệu và chính sách

Mốc thiết kế `v1-shared-layout`.

Đọc nội dung theo địa chỉ từng trang. Mỗi trang có liên kết riêng để thử trực tiếp, kể cả khi chưa biên tập nội dung.

## 1. Mở nhanh để thử

- [Mở màn 26](index.html) · [Giới thiệu](index.html?slug=about) · [Mua hàng và đổi trả](index.html?slug=shipping_return).
- [Bảo hành](index.html?slug=warranty_policy) · [Bảo mật](index.html?slug=privacy) · [Mã lạ](index.html?slug=unknown).

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Chọn trang | Mở trực tiếp hoặc chọn liên kết | Đổi mục hoặc quay lại bằng trình duyệt |
| S1 | Đọc nội dung | Cuộn qua bài viết | Chuyển mục hoặc tải lại |

## 3. S0 · Chọn trang

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Mặc định | Mở không kèm mã trang | Hiện Giới thiệu, ngày cập nhật, tiêu đề và thân bài |
| Trang khác | Bấm lần lượt ba chính sách và xem địa chỉ | Địa chỉ đổi theo mục. Khi chưa có bản lưu, các mẫu có thể lặp tiêu đề, nội dung và dấu chọn Giới thiệu |
| Mã lạ | Mở liên kết mã lạ | Giữ nội dung mặc định. Không có màn báo mất trang riêng |

## 4. S1 · Đọc nội dung

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Bản có sẵn | Đọc bài Giới thiệu từ đầu đến cuối | Phân biệt tên trang, tiêu đề trong bài, đoạn văn và chữ nhấn mạnh. Ngày cập nhật thuộc khung mẫu |
| Bản đã lưu, tùy chọn | Trong cùng trình duyệt, mở [biên tập](../../18-website-cms/v1-shared-layout/index.html), chọn Bảo hành, đặt tên “Bảo hành thử”, nhập `# Điều kiện` rồi xuống dòng nhập `Giữ **phiếu**.`, lưu và mở lại trang Bảo hành | Tiêu đề chính lấy tên đã lưu, Điều kiện thành tiêu đề con và phiếu in đậm. Không cần làm bước này để thử điều hướng |
| Nội dung đặc biệt | Trong phiên thử riêng, lưu một dòng `<b>Chữ</b>` rồi thử lưu thân bài trống | Dấu thẻ hiện như văn bản. Thân bài trống vẫn giữ khung và tên trang. Mở phiên riêng tư mới để đọc lại mẫu ban đầu |

## 5. Kiểm tra trước khi duyệt

- [ ] Kiểm tra địa chỉ và nội dung từng mục riêng biệt.
- [ ] Thử Quay lại và tải lại trên cùng địa chỉ.
- [ ] Trên màn hẹp kiểm tra xuống dòng của liên kết chính sách, tiêu đề và đoạn dài.
