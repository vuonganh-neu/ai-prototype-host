# SPEC-NOTES — 06-order-lookup-eye-book / v1-mobile-portal (P05, bản nháp)

Persona `consumer-reader` · mobile-first (kiểm 375px, tablet 768px). Chỉ là bản nháp; chưa seal/promote.

## Phạm vi & nền tận dụng
- Shell website khách (header Minh Quang + dải nav pill + footer) giữ như `00-full-mvp@v4`. Nav pill chỉ là khung, bấm mục khác chỉ báo "ngoài phạm vi".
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
