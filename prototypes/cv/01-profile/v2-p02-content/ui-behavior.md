# 01-profile

Mốc thiết kế `v1` · P00.

Từ menu chính vào Hồ sơ, Dự án, CV, Blog. Nhóm Công cụ mở Hỏi đáp và Đối chiếu JD. Hồ sơ có giới thiệu, thế mạnh, quá trình làm việc, dự án và bài chia sẻ. Nhãn Cần bổ sung dành cho dữ liệu chưa cung cấp.

Mở qua HTTP để thử lưu trữ trình duyệt và chuyển màn. Dùng dữ liệu mẫu.

## Vòng Studio

Kiểm khoảng cách tiêu đề, dấu tiếng Việt và nhóm nút ở 390, 768 và 1440 px. Về tôi nền trắng, Hành trình nền xanh nhạt với đường thời gian, năng lực nền vàng kem. Hỏi đáp và Đối chiếu JD mở trực tiếp từ menu.

## P02 — cập nhật nội dung

- Mở trang tiếng Việt để xem nội dung được cập nhật từ nguồn P02; bản tiếng Anh dùng cùng cấu trúc và nội dung đã dịch.
- Khung, điều hướng và các thao tác đã chốt ở v1 được giữ; các liên kết giữa ba màn dẫn tới bản P02.
- Thông tin cá nhân/liên hệ ngoài phạm vi DEC-002 không hiển thị. Chưa có URL bài viết thì không hiện liên kết bài viết.

## Nội dung được duyệt — P02
- Bốn kết quả ngắn gọn hiển thị theo lưới; chọn Xem thêm hoặc dùng bàn phím để mở từng mục Về tôi ngay trong trang, nhấp ra ngoài, rời focus hoặc nhấn Escape để đóng.
- Bốn bài viết có nút Xem thêm chưa khả dụng cho tới khi bài viết được xuất bản.

## Nội dung được duyệt mới
- Liên hệ bằng email được duyệt; không hiển thị số điện thoại.

## Phản hồi giao diện P02
- Bốn mục Về tôi xem trước tối đa ba dòng. Chọn Xem thêm để mở nội dung đầy đủ nổi tại chỗ; rời chuột, chuyển focus ra ngoài, click ra ngoài hoặc nhấn Escape để đóng. Viền sáng chuyển động dừng khi bật giảm chuyển động.
- Các nút xem thêm bài viết căn phải; bài viết chưa xuất bản vẫn chưa khả dụng.

## P02 — ngôn ngữ và layout chung

Chọn EN hoặc VI để đổi nội dung ngay trên cùng trang; điều hướng giữa ba màn giữ ngôn ngữ đang chọn. Địa chỉ `index.vi.html` cũ chuyển tiếp đến trang tiếng Việt. Nội dung công khai nằm trong `content.json`, khung chung ở `00-layout/v2-p02`; mở qua HTTP.
