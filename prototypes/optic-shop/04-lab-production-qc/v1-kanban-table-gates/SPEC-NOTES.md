# SPEC-NOTES — Sản xuất Lab và QC (`04-lab-production-qc` · v1-kanban-table-gates · phase P05)

Nền: Lab Kanban/QC của `00-full-mvp@v4-guided-demo`. Khung điều hướng, PRJ-001..004 giữ nguyên (KPI có viền trái màu).

## Công đoạn (theo hợp đồng `LabStage`)
CONFIRMED → PREP → **PRE_INSPECT** → CUT_MOUNT → QC → READY → HANDED_OVER (+ CANCELLED).
Bản MVP cũ thiếu PRE_INSPECT («Kiểm phôi»); bản này thêm cột thứ 3. READY→HANDED_OVER không phải cột kéo thả mà là nút «Bàn giao».

## Quy tắc chuyển công đoạn (một hàm `requestMove` dùng chung cho kéo thả, nút ‹ ›, ô «Chuyển tới…», phím tắt, drawer)
| Trường hợp | Hành vi |
|---|---|
| Tiến đúng 1 bước (không vào READY) | Chuyển ngay |
| Nhảy ≥2 bước | Hộp thoại xác nhận, liệt kê công đoạn bị bỏ qua, phải tích «đã thực hiện xong» |
| Vào READY khi QC < 4/4 (kể cả nhảy từ cột trước QC) | **Cổng QC**: tích đủ 4/4 ngay trong hộp thoại. Chủ cửa hàng được «cho qua» kèm lý do ≥ 6 ký tự (ghi vào lịch sử) |
| Lùi công đoạn | Hộp thoại bắt buộc chọn lý do; QC bị xoá; lý do «Mài hỏng phôi» → trừ 1 phôi (LAB_SPOILAGE) + Rework +1 |
| Vào READY | Gửi Zalo (mô phỏng) như bản cũ |
| READY → Bàn giao | Xác nhận đã thu đủ tiền + khách đã thử kính; phiếu sang bảng «đã hoàn thành» |
Khi kéo, cột đích đổi viền: xanh = hợp lệ, vàng = cần xác nhận (nhảy bước / lùi), đỏ = qua cổng QC, kèm dòng chữ giải thích.

## Phương án không cần kéo thả (tablet/bàn phím)
- Nút `‹ Lùi` / `Tiến ›` trên thẻ; trên bảng có `‹ ›` và ô chọn «Chuyển tới…».
- Bàn phím: Tab chọn thẻ, `Shift + ←/→` chuyển công đoạn, `Enter` mở phiếu.
- Drawer phiếu có «Lùi công đoạn» / «Tiến →». HTML5 drag không chạy trên cảm ứng nên tablet dùng các nút; code thật có thể thêm pointer-events nếu cần.

## Chế độ Bảng
Công tắc Kanban | Bảng cạnh thanh công cụ. Bảng: tìm kiếm (JOB, đơn, khách, SĐT, gọng/tròng, KTV), lọc trạng thái (chip kèm số lượng), lọc người phụ trách (gồm «Chưa phân công»), chip «Chỉ phiếu trễ hạn», sắp xếp, cột **Người phụ trách** đổi được ngay bằng ô chọn, tiêu đề cố định khi cuộn (tối đa cao 520px). Kanban dùng chung tìm kiếm / KTV / trễ hạn; mỗi cột cuộn riêng (tối đa 560px).

## Bảng «Đơn Lab đã hoàn thành»
Dưới Kanban/Bảng, cuộn trong khung cao 340px, tiêu đề cố định. Gồm HANDED_OVER và CANCELLED, lọc nhanh Tất cả / Hôm nay / 7 ngày, dùng chung ô tìm kiếm. Bấm dòng mở phiếu chỉ-xem.

## Sửa lỗi căn lệch text / select / checkbox (áp dụng toàn site)
Nguyên nhân: checkbox có margin mặc định và nằm theo baseline, `label` không phải flex nên ô tích cao hơn chữ; input và select khác padding/line-height nên chữ lệch dọc so với nhãn.
Cách sửa (xem khối «P05 · FIX CĂN LỆCH» cuối `styles.css`):
1. `.input/.select` cao cố định 36px (nhỏ: 30px), `padding: 0 11px`, `line-height: 20px`; `.textarea` riêng.
2. `.select` dùng `appearance:none` + mũi tên SVG nền, chừa `padding-right: 32px` để chữ không lệch giữa các trình duyệt.
3. `input[type=checkbox|radio]` 16×16, `margin:0`, `accent-color`.
4. Chip/dòng chọn: `display:inline-flex; align-items:center; gap:8px; height:36px; line-height:1` (`.chip-check`, `.check-row`); thêm `label:has(> input[type=checkbox])` làm lưới an toàn cho mọi label chưa đổi class.
5. Kiểm đo trên bản nháp: tâm checkbox và tâm chữ chênh 0px; 4 control trên thanh công cụ cùng cao 36px.
Code thật: áp thành component chung (Chip/Checkbox/Select) thay vì CSS rời từng màn.

## Dữ liệu mẫu
46 phiếu: 24 đang sản xuất (21 phiếu mới + 3 phiếu cũ, 7 trễ hạn, có Rework, có phiếu chưa phân công), 22 hoàn thành (20 bàn giao, 2 huỷ). Đồng hồ mẫu cố định 15:00 19/11/2026 để thử «trễ hạn».

## Giả định cần người xác nhận
1. Thêm công đoạn PRE_INSPECT («Kiểm phôi») theo hợp đồng; tên hiển thị tiếng Việt do mockup tự đặt.
2. Chỉ Chủ cửa hàng được cho qua cổng QC khi chưa đủ 4/4 (lý do bắt buộc). KTV không có quyền này.
3. Lùi công đoạn luôn xoá kết quả QC và bắt buộc lý do; chỉ «Mài hỏng phôi» trừ kho.
4. «Bàn giao» yêu cầu đã thu đủ tiền; chưa mô hình hoá giao một phần.
5. Huỷ phiếu (CANCELLED) chỉ hiển thị ở bảng hoàn thành; chưa thiết kế thao tác huỷ.
6. Trễ hạn tính so với hạn hẹn khách (`dueAt`), chưa có SLA theo từng công đoạn.
7. Ai cũng đổi được người phụ trách (chưa chia quyền); chưa giới hạn KTV chỉ thao tác phiếu của mình.
