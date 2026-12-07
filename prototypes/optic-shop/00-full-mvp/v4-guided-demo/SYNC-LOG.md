# SYNC-LOG — 00-full-mvp / v4-guided-demo

## 2026-12-07 — Đồng bộ shell Website khách theo frontend thật
Theo yêu cầu người dùng (không qua review): bản chốt cũ lệch `frontend/apps/optic-web-portal` (`src/App.vue`, `src/styles/portal.css`) nên cập nhật **chỉ phần header / menu / footer của bề mặt Website**; không đổi nội dung các trang, bề mặt Quản lý cửa hàng, dữ liệu, kịch bản guided-demo.
- **Menu**: 6 pill viền → 7 link-pill đúng bản thật: Sản phẩm · Tư vấn Ngân sách · Thử kính ảo · Đặt lịch & Hỏi mua · Tra cứu đơn / Lab · Sổ Kính cá nhân (Đã đăng nhập) · Giới thiệu & Chính sách. Active = nền `--accent-subtle` + chữ teal đậm. Mockup không có trang `/track` riêng: "Tra cứu đơn / Lab" mở trang Sổ Kính (có thẻ Bộ kính & Tiến độ gia công), không tô active.
- **Header**: sticky; ô logo chữ cái đầu nền teal; tên cửa hàng + tagline/địa chỉ; bên phải Hotline + nút "Đặt lịch đo mắt" (→ Đặt lịch). Ô "Khách hàng:" giữ lại làm công cụ demo (kịch bản guided-demo dùng `web.customer`), bản thật không có.
- **Footer**: nền `#142220`, 3 cột: thương hiệu/địa chỉ/giờ mở cửa · Thông tin Chuyển khoản Chính thức · Chính sách & Hỗ trợ (4 link tới trang CMS tương ứng).
- Container 1200px/padding 16px (mobile 12px) như bản thật.
- Lệch ở frontend thật: `--accent-soft`, `--font-serif` chưa định nghĩa (xem SPEC-NOTES 06); mockup dùng `--accent-subtle`, `--font-display`.
- Đánh dấu: v4 đã promote; sửa tại chỗ là ngoại lệ do người dùng chỉ định trực tiếp.
