# CV V1 · P00

Mỗi mã màn hình có đúng một thư mục `v1`. Khung chung nằm ở `00-layout/v1`.
Các part đầu trang, bộ chọn ngôn ngữ, menu công khai/quản trị và chân trang
là HTML dùng chung. Mỗi trang có các vùng `shell:*` chứa bản HTML đã ghép,
để điều hướng và nội dung tĩnh sử dụng được khi tắt JavaScript.
Sau khi sửa các part, chạy `python3 00-layout/v1/render_shell.py` từ thư mục
`prototypes/cv` để đồng bộ các trang.

CSS nền, form, drawer và tab dùng chung. Các tập lệnh thành phần đặt trong
`components/`, còn mỗi màn giữ dữ liệu mẫu và tương tác riêng.

Thư viện media dùng ảnh mẫu và dữ liệu trình duyệt trong V1. Khi triển khai,
dự kiến dùng SeaweedFS qua giao diện S3; khóa đối tượng, quyền đọc, tải lên
và lưu trữ áp dụng theo contract ở giai đoạn implementation. Đăng nhập Google,
Admin, lập chỉ mục ngoài và hẹn giờ đăng là các luồng mô phỏng tại chỗ.
