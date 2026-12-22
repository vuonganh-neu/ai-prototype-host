## Thứ tự nạp CSS

1. `tokens.css` và `shell.css` cho token và khung trang.
2. CSS của các phần đang dùng trong `menu/`, `header/`, `portal-menu/` và `footer/`.
3. Các tệp cần dùng trong `components/`, sau đó là `base.css` cho kiểu chung.
4. Màn 05, 06 và 20–26 nạp thêm `portal.css`, `otp-login.css` và `portal-customer.css`.
5. `proto-bar/proto-bar.css` cho thanh demo và khoảng trống dành cho thanh này.
6. `./styles.css` của màn hình.

## Các phần dùng chung

`proto-bar`, `sidebar`, `header`, `footer` (`data-variant` hoặc `body[data-surface]`: `staff` | `public`), `portal-menu`.
Công cụ demo của màn (chọn ca mẫu, Reset…) đặt làm con của `<div data-part="proto-bar">`; phần tử có `data-slot-meta` sang vùng bên phải.
