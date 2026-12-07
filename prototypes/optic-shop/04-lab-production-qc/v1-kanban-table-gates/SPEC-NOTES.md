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
| READY → Bàn giao | Xác nhận đã thu đủ tiền + khách đã thử kính; phiếu sang tab «Đã hoàn thành» |
Khi kéo, cột đích đổi viền: xanh = hợp lệ, vàng = cần xác nhận (nhảy bước / lùi), đỏ = qua cổng QC, kèm dòng chữ giải thích.

## Phương án không cần kéo thả (tablet/bàn phím)
- Nút `‹ Lùi` / `Tiến ›` trên thẻ; trên bảng có `‹ ›` và ô chọn «Chuyển tới…».
- Bàn phím: Tab chọn thẻ, `Shift + ←/→` chuyển công đoạn, `Enter` mở phiếu.
- Drawer phiếu có «Lùi công đoạn» / «Tiến →». HTML5 drag không chạy trên cảm ứng nên tablet dùng các nút; code thật có thể thêm pointer-events nếu cần.

## Chế độ Bảng
Công tắc Kanban | Bảng cạnh thanh công cụ. Bảng: tìm kiếm (JOB, đơn, khách, SĐT, gọng/tròng, KTV), lọc trạng thái (chip kèm số lượng), lọc người phụ trách (gồm «Chưa phân công»), chip «Chỉ phiếu trễ hạn», sắp xếp, cột **Người phụ trách** đổi được ngay bằng ô chọn, tiêu đề cố định khi cuộn (tối đa cao 520px). Kanban dùng chung tìm kiếm / KTV / trễ hạn; mỗi cột cuộn riêng (tối đa 560px).

## Tab «Đang sản xuất | Đã hoàn thành» (rev2 · theo phản hồi người dùng)
Bảng «Đơn Lab đã hoàn thành» không còn nằm dưới Kanban/Bảng mà chuyển nguyên vào tab thứ hai, dùng mẫu `.tab-btn` + `.tab-count` của màn 01.
- Thanh tab đặt giữa dải KPI và thanh công cụ; mỗi tab có số đếm (Đang sản xuất = phiếu chưa bàn giao/huỷ; Đã hoàn thành = tổng HANDED_OVER + CANCELLED, không phụ thuộc bộ lọc).
- Tab «Đang sản xuất»: y nguyên cũ (công tắc Kanban | Bảng, chip trễ hạn, thanh trạng thái, bảng/kanban).
- Tab «Đã hoàn thành»: cùng cột, cùng bộ lọc Tất cả / Hôm nay / 7 ngày, dùng chung ô tìm kiếm + lọc người phụ trách; ẩn chip «Chỉ phiếu trễ hạn» và công tắc Kanban | Bảng (không áp dụng). Cuộn trong khung cao 340px, tiêu đề cố định. Bấm dòng mở phiếu chỉ-xem. Trạng thái rỗng: «Chưa phiếu hoàn thành trong phạm vi này.»
- Tab hiện tại giữ khi bàn giao/chuyển công đoạn (phiếu bàn giao xong làm số đếm tab «Đã hoàn thành» tăng).

## Căn chỉnh shell theo bản chốt (rev2)
Tham chiếu: `00-full-mvp@v4`, `01@v2`, `02@v2` + DESIGN-CONTEXT. Chỉ đổi giá trị, không đổi tên menu/bố cục:
- Token: `--text-muted #768784→#5F706D` (đạt tương phản), `--sidebar-text-muted #7EB0A8→#8ABCB4`, `--border-strong →#CBD6D5`, `--radius-lg 11→10px`, `--font-display` → Be Vietnam Pro (không dùng Newsreader ngoài trang Website), thêm `--bg-elevated`, line-height body 1.5.
- Sidebar: nhãn nhóm 12px/0.04em (trước 10.5px), mô tả thương hiệu và tag phiên bản 12px, nút thu gọn 28px, `aria-label` cho `<aside>` và nút thu gọn.
- Header: min-height 58, padding 8×20, tên trang 15px/700. Vùng làm việc: padding 18×20×28, rộng tối đa 1520px căn giữa. Footer padding 14×20. Tiêu đề trang 20px/700, mô tả 13px, căn đầu (flex-start).
- Focus bàn phím: viền 2px `--accent-primary` toàn site (xanh bạc hà trong sidebar); thêm `.sr-only`.
Chưa đổi (chủ ý): thanh `proto-bar` + công tắc Website & Sổ Kính kế thừa từ 00 (01/02 là màn đơn, không có) — giữ vì 00 đã chốt có; nút/nhãn sidebar do JS dựng giữ nguyên.
Ghi chú quy ước chung cho phiên màn 06: dùng cùng bộ token trên (đặc biệt `--text-muted`, `--border-strong`, `--radius-lg 10px`, focus ring) và mẫu tab `.tab-btn/.tab-count`.
Ghi chú quy trình: sửa tại chỗ theo yêu cầu trực tiếp của người dùng; `proto revise` từ chối vì chưa có báo cáo review nên chưa tăng số rev trong meta.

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
5. Huỷ phiếu (CANCELLED) chỉ hiển thị ở tab «Đã hoàn thành»; chưa thiết kế thao tác huỷ.
6. Trễ hạn tính so với hạn hẹn khách (`dueAt`), chưa có SLA theo từng công đoạn.
7. Ai cũng đổi được người phụ trách (chưa chia quyền); chưa giới hạn KTV chỉ thao tác phiếu của mình.
