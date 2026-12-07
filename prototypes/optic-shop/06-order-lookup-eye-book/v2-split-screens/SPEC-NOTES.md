# SPEC-NOTES — 06-order-lookup-eye-book / v2-split-screens (P05, bản nháp)

Persona `consumer-reader` · mobile-first (kiểm 375px, tablet 768px). Chỉ là bản nháp; chưa seal/promote.

## v2-split-screens — thay đổi so với v1 (phản hồi người dùng, bước human)
1. **Bỏ thanh tab «Đơn hàng | Sổ kính»**. Mỗi mục menu là một màn hình riêng: «Tra cứu đơn / Lab» → màn Tra cứu đơn; «Sổ Kính cá nhân» → màn Sổ kính. Mỗi màn có tiêu đề riêng (badge «Cổng khách hàng» + H1 + dòng chào) và badge Zalo OA; nội dung từng màn giữ nguyên v1. Số lượng đơn/lần đo vẫn thấy ở bộ lọc «Tất cả» và tiêu đề «Lịch sử đo mắt (n)». Nút «Xem Sổ kính» trong chi tiết đơn chuyển sang màn Sổ kính và đổi mục menu active.
2. **Header — vùng tài khoản cố định**: luôn có một ô bên phải (rộng cố định ~260px). Đã đăng nhập = chip tên + SĐT che + Đăng xuất; **đăng xuất = nút «Đăng nhập»** (bấm → báo chuyển sang luồng `05-customer-login-otp`). Nút «Đặt lịch đo mắt» và Hotline giữ nguyên vị trí ở cả hai trạng thái, không bị dịch sang phải. Mobile: ô tài khoản xuống dòng riêng, full width.
3. Đăng xuất vẫn xem được hai mục menu: hiện khung đăng nhập placeholder theo đúng màn đang chọn.
4. Bản v1 giữ nguyên (đã được xem). Version vẫn nháp, chưa review/khóa/promote.

## Phạm vi & nền tận dụng
- Shell website khách (header Minh Quang + dải nav pill + footer) khớp `00-full-mvp@v4-guided-demo` (bản chốt) — xem mục "Hiệu chỉnh rev (shell)". Nav pill chỉ là khung, bấm mục khác chỉ báo "ngoài phạm vi".
- **Sổ kính giữ bố cục cũ**: Biểu đồ độ cận + Bộ kính | Lịch sử đo mắt (bảng Rx OD/OS). Chỉ tối ưu mobile (1 cột, bảng Rx vừa 375px, chart đổi kích thước theo màn hình).
- **Tra cứu đơn**: bản chốt `00-full-mvp` không có màn danh sách đơn riêng (chỉ có thẻ "Bộ kính & Tiến độ gia công" trong Sổ kính). Tab **Đơn hàng** là phần bổ sung, dựng theo ADR-004 §2.4/§2.6 (đơn, tiến độ `LabStage`, thanh toán, bảo hành). **Cần người xác nhận** đây đúng ý "màn hình tra cứu hiện có".

## Cổng vào (placeholder)
- Thanh đen "MOCKUP · Cổng vào (giả lập)" chọn: Lan (nhiều dữ liệu) / Khoa (ít) / Nam (rỗng) / Chưa xác thực. Thanh này **không thuộc sản phẩm**.
- "Chưa xác thực" hiện khung placeholder cho luồng SĐT → OTP của `05-customer-login-otp`. **Ghép sau**: thay `renderGate()` bằng màn đó; sau khi xác thực thành công vào thẳng `renderHome()`. Nút "Đăng xuất" quay về cổng.
- Trường hợp nhiều hồ sơ cùng SĐT xử lý ở phiên 05 (chọn hồ sơ trước khi vào đây).

## Dữ liệu mẫu (app.js)
- Lan: 14 đơn (2 đang gia công, 2 sẵn sàng nhận, 8 đã giao, 2 bảo hành có phiếu BH), 9 lần khám 2021→2026 (cả toa ngoài), 5 bộ kính.
- Khoa (trẻ em): 2 đơn, 3 toa, độ cận tăng nhanh. Nam: rỗng (cả Đơn hàng lẫn Sổ kính).
- Trạng thái rỗng: không có đơn / Sổ kính trống / lọc không ra kết quả (có nút Xoá bộ lọc).

## Hành vi
- Đơn: tìm theo mã/tên kính, lọc trạng thái (radio chip có số đếm), checkbox "chỉ đơn còn phải thanh toán", sắp xếp, gom theo tháng, "Xem thêm" mỗi lần 6 đơn. Chạm thẻ → bottom sheet (mobile) / hộp thoại giữa màn (tablet+) có sản phẩm, thanh toán, tiến độ 6 bước, bảo hành, nút sang Sổ kính.
- Tiến độ: thẻ danh sách dùng thanh 6 đoạn + "Bước n/6"; chi tiết dùng 6 pill (3 cột trên mobile). Dùng `LabStage` chuẩn có `PRE_INSPECT` theo ADR-004 (bản v4 cũ chỉ 5 pill).
- Sổ kính: lọc khoảng thời gian biểu đồ, lọc nguồn toa (Tất cả/Tại Minh Quang/Toa ngoài), "Xem thêm 3 lần đo", nhãn chênh OD so với lần trước (▲ tăng độ cận).
- BR-15 hiển thị cuối Sổ kính; chỉ toa đã ký (SIGNED/LOCKED_FOR_LAB) — DRAFT/SUPERSEDED/CANCELLED không bao giờ hiện. Tab Đơn hàng **không** hiện số đo (đúng ADR-004 order tracker); số đo chỉ ở Sổ kính. Không hiện giá vốn/ghi chú nội bộ.
- SĐT hiển thị che giữa (`0912 *** 678`).

## Sửa lỗi căn lệch text / select / checkbox (áp dụng toàn site khi code thật)
Nguyên nhân: checkbox mặc định `vertical-align: baseline` + chip không flex → ô tích cao hơn chữ; input/select khác `line-height`, `height`, `padding` so với nhãn.
```css
.chip{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;font:600 13px/1.25 var(--font-sans)}
.chip input[type=checkbox],.chip input[type=radio]{width:18px;height:18px;margin:0;flex:none;accent-color:var(--accent-primary)}
.input,.select{height:44px;padding:0 12px;font:500 14px/1.25 var(--font-sans);appearance:none}  /* cùng chiều cao & line-height */
.field{display:flex;flex-direction:column;gap:6px} .field>label{line-height:1.3}
```
- Chip bọc `<label>` chứa input + chữ (nhấn cả chip để chọn). Vùng chạm ≥ 40–44px.
- Chống tràn ngang 375px: grid dùng `minmax(0,1fr)`, item của flex/grid có `min-width:0`, thanh chip cuộn ngang có `overflow-x:auto`.

## Giả định cần người xác nhận
1. Tab "Đơn hàng" là phần mới đúng ý "tra cứu đơn"; đơn trạng thái gom 4 nhóm: Đang gia công / Sẵn sàng nhận / Đã giao / Bảo hành (đơn đã giao có phiếu BH đang mở hoặc vừa xử lý).
2. Thời hạn giữ máy (`keepUntil`) và dự kiến xong (`eta`) là dữ liệu BE chưa có trong ADR — cần hỏi PO/BE có cung cấp không.
3. Hiển thị "còn phải thanh toán" cho khách trên cổng (ADR có `paidVnd/remainingVnd`).
4. Lịch hẹn của khách (ADR §2.6 có `appointments`) chưa đưa vào v1 để giữ phạm vi.
5. Liên kết Zalo OA chỉ hiển thị trạng thái (gửi/nhận thật để P03).

## Hiệu chỉnh rev (shell) — 2026-12-07 (rev2: đồng bộ theo frontend thật)
Nội dung (Tra cứu đơn, Sổ kính) chốt và **giữ nguyên**. Shell website khách được đồng bộ theo **frontend thật** `frontend/apps/optic-web-portal` (`src/App.vue`, `src/styles/portal.css`; người dùng cung cấp ảnh chụp `/eyebook`) — bản chốt `00-full-mvp@v4` cũ lệch bản thật nên cũng đã được cập nhật cùng quy ước (xem SPEC log trong 00 v4).
- **Menu (7 mục, đúng thứ tự/nhãn bản thật)**: Sản phẩm · Tư vấn Ngân sách · Thử kính ảo · Đặt lịch & Hỏi mua · Tra cứu đơn / Lab · Sổ Kính cá nhân (Đã đăng nhập) · Giới thiệu & Chính sách. Kiểu link-pill chữ (không viền), active = nền `--accent-subtle` + chữ teal đậm, hover nền `#EFF4F3`. Ánh xạ: "Tra cứu đơn / Lab" → tab **Đơn hàng**; "Sổ Kính cá nhân" → tab **Sổ kính**; mục khác báo "ngoài phạm vi". Chưa đăng nhập: bỏ hậu tố "(Đã đăng nhập)". Mobile: dải cuộn ngang như bản thật, mục active tự cuộn vào giữa.
- **Header**: sticky, nền trắng 96% + blur, ô logo chữ cái đầu (teal), tên cửa hàng Newsreader 18px + dòng tagline/địa chỉ chữ hoa mono nhỏ, bên phải Hotline + nút "Đặt lịch đo mắt"; chip tài khoản (tên, SĐT che, Đăng xuất) là phần bổ sung của cổng đã xác thực (bản thật chưa có). Mobile (≤640px): header không sticky (tránh chiếm ~250px màn hình), ẩn Hotline. ≥641px: thanh tab Đơn hàng/Sổ kính sticky ngay dưới header (`--hdr-h`).
- **Footer**: nền `#142220`, 3 cột auto-fit (thương hiệu + địa chỉ/Zalo/giờ mở cửa · Thông tin Chuyển khoản Chính thức · Chính sách & Hỗ trợ 4 link). Link chỉ báo "ngoài phạm vi".
- **Lệch cần ghi nhận ở frontend thật** (không sửa trong phiên này, ngoài lane): `portal.css` dùng `--accent-soft` và `--font-serif` chưa được định nghĩa trong `optic-ui/tokens.css` (chỉ có `--accent-subtle`, `--font-display`) ⇒ trên bản thật pill active không có nền và tên cửa hàng không dùng Newsreader. Mockup dùng giá trị dự định (`--accent-subtle`, `--font-display`). Nên ghi vào `docs/bugs.md` khi code thật.
- Giữ `--text-muted:#6B7C79` (đậm hơn `#768784` của tokens thật để đạt tương phản AA) — đề xuất đổi ở tokens khi code thật.
- Thanh "MOCKUP · Cổng vào (giả lập)" không đổi. Version vẫn nháp; chưa review/khóa. `proto revise` không chạy được vì chưa có báo cáo review.
