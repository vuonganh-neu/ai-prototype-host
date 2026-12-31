# 02-projects

Mốc thiết kế `v1` · P00.

Thử lọc theo nhóm, tìm theo chữ, đặt lại và trạng thái không có kết quả. Mở case study, bấm Esc để trả focus. Khi tắt JS, mở chi tiết bằng phần thu gọn. Chỉnh projects.json rồi dùng render_projects.py để cập nhật hai trang tĩnh. ID giữ cố định để các minh chứng vẫn trỏ đúng.

Mở qua HTTP để thử lưu trữ trình duyệt và chuyển màn. Dùng dữ liệu mẫu.

## Vòng Studio

Mỗi dự án có nhận diện minh họa theo JSON. Bật bộ lọc, mở case study ở panel phải, đóng bằng Escape hoặc nút Đóng rồi kiểm focus. Ở màn hẹp panel phủ chiều ngang. Tắt JS để thử chi tiết mở rộng trong thẻ. Có thể thay visual ở projects.json và chạy lại render_projects.py.

## P02 — cập nhật nội dung

- Mở trang tiếng Việt để xem nội dung được cập nhật từ nguồn P02; bản tiếng Anh dùng cùng cấu trúc và nội dung đã dịch.
- Khung, điều hướng và các thao tác đã chốt ở v1 được giữ; các liên kết giữa ba màn dẫn tới bản P02.
- Thông tin cá nhân/liên hệ ngoài phạm vi DEC-002 không hiển thị. Chưa có URL bài viết thì không hiện liên kết bài viết.
- Mở mục quy trình phát triển cùng AI để xem kết quả, vai trò, các stage và điểm duyệt của con người; các liên kết dự án trỏ tới thẻ tương ứng.

## Nội dung được duyệt — P02
- Mở Xem chi tiết trên mỗi dự án để xem mô tả, vai trò, công nghệ sử dụng và kết quả. Không có JavaScript thì mở bằng phần thu gọn.
- Bốn khu vực ngoài danh mục dự án được tạm ẩn.

## Phản hồi P02
- Telebot được đưa lên vị trí dự án nổi bật đầu tiên; OGSC hiển thị đúng tên dự án. Nội dung Optic Shop thể hiện AI hỗ trợ và con người kiểm soát.

## Nội dung được duyệt mới
- Danh sách chỉ tính các dự án tiêu biểu đang hiển thị; thử tìm kiếm và bộ lọc để kiểm số lượng. My School có đủ mô tả, vai trò, công nghệ và kết quả.

## Phản hồi giao diện P02
- Nút Xem chi tiết được căn về bên phải trong thẻ dự án.

## P02 — ngôn ngữ và layout chung

Chọn EN hoặc VI để đổi nội dung ngay trên cùng trang; điều hướng giữa ba màn giữ ngôn ngữ đang chọn. Địa chỉ `index.vi.html` cũ chuyển tiếp đến trang tiếng Việt. Nội dung công khai nằm trong `content.json`, khung chung ở `00-layout/v2-p02`; mở qua HTTP.
