# SPEC-NOTES — 03-inventory-transactions / v2-drawer-print-pager (P05, bản nháp)

## Vấn đề giải quyết
Lập phiếu kho cho tròng (dải độ) hoặc gọng có biến thể báo `tierId is required` → không cập nhật được tồn.
Thiết kế: **hướng dẫn trước, chặn đúng chỗ, không lộ mã kỹ thuật**.

## Luồng
1. Màn Kho có 2 tab: *Tồn kho hiện tại* (hàng có biến thể / dải độ mở rộng ra từng dòng con, mỗi dòng có Nhập/Xuất nhanh) và *Sổ giao dịch kho* (lọc loại, nhóm, thời gian, tìm theo chứng từ/mã phiếu; bấm mã phiếu để lọc cùng phiếu).
2. **Lập phiếu** (modal rộng, không còn drawer hẹp): loại phiếu Nhập / Xuất / Điều chỉnh (+/−), lý do (map ra `txType`), Chứng từ/PO, Diễn giải; nhiều dòng.
3. Mỗi dòng: chọn hàng → nếu có biến thể/dải độ thì **ô chọn chuyển màu cam, bắt buộc chọn** bằng bảng thẻ có **tồn hiện tại từng biến thể/dải**; tròng có ô "nhập SPH/CYL của khách" để gợi ý đúng dải; mục đã dùng ở dòng khác bị khoá.
4. Kiểm tra từng dòng ngay khi nhập: vượt tồn (kèm nút "Xuất tối đa N"), hết hàng, trùng dòng, tròng chưa khai báo dải độ (hướng dẫn sang màn Sản phẩm), số đếm kiểm kê trùng tồn.
5. "Kiểm tra & xem lại phiếu" → màn xác nhận (tồn trước / +− / tồn sau, giá trị theo giá vốn chỉ hiện cho Chủ cửa hàng; điều chỉnh giảm cần tick xác nhận đã kiểm đếm) → ghi sổ → tự chuyển sang Sổ giao dịch, đánh dấu các dòng mới.

## Map loại phiếu → `txType`
Nhập: INBOUND, RETURN_IN · Xuất: LAB_CONSUME, LAB_SPOILAGE, ADJUSTMENT(−) · Điều chỉnh: ADJUSTMENT(±), STOCKTAKE (nhập số đếm, hệ thống tính chênh lệch). SALE_OUT chỉ do POS tạo.
Mỗi dòng gửi `variantId` XOR `tierId` (ADR-002); `balanceAfter` là số dư của biến thể/dải.

## Sửa lỗi căn lệch text/select/checkbox (áp dụng toàn site)
- Mọi `input`/`select` cùng `--ctl-h: 38px` (`.sm` = 32px), `line-height:1.25`, `padding: 0 12px`; select bỏ native (`appearance:none`) + mũi tên SVG nền.
- Chip/nhãn checkbox: `.chk { display:inline-flex; align-items:center; gap:8px; min-height:var(--ctl-h) }`; checkbox tự vẽ `appearance:none; width/height:16px; margin:0` (gốc lệch do baseline + margin mặc định).
- Nhãn field `display:block; line-height:1.3; margin-bottom:5px`. Pill lọc `inline-flex` + `height:30px`.
- Xem khối "SỬA LỖI CĂN LỆCH" đầu phần bổ sung trong `styles.css` — chép nguyên cho code thật.

## Giả định cần người xác nhận
1. Một phiếu nhiều dòng cần API ghi **một lần, tất cả hoặc không** (vd `POST /inventory/transactions/batch`) hoặc N lần gọi trong một transaction; hiện hợp đồng chỉ có 1 giao dịch/lần. Mã phiếu `PK-yymm-nnn` là khái niệm UI (cần cột/nhóm `slip_code`).
2. Ngưỡng "sắp hết" tính trên tổng tồn sản phẩm; từng biến thể/dải chỉ cảnh báo khi = 0.
3. Không cho tồn âm ở phiếu Xuất/Điều chỉnh.
4. Lý do "Xuất khác" dùng ADJUSTMENT (hợp đồng chưa có loại trả NCC).
5. Vai trò lập phiếu: Chủ cửa hàng và KTV Lab (theo `editStock`); Thu ngân chỉ xem.
6. Tròng chưa có dải độ: không nhập được ở đây, dẫn sang màn Sản phẩm (thống nhất với màn 1 — nhập tồn đầu kỳ).
7. Tồn theo từng ô SPH×CYL vẫn chưa làm (B-01), tồn theo dải.

## Thay đổi so với v1 (phản hồi người dùng)
1. **Phân trang Tồn kho hiện tại**: 8 mã/trang, nút ‹ 1 2 › + "Hiển thị a–b / n"; đổi bộ lọc/tìm kiếm về trang 1. Sổ giao dịch dùng chung bộ phân trang.
2. **Popup → drawer căn phải** (rộng 940px, full chiều cao, đầu/chân khớp màn 01) cho cả bước lập phiếu và bước xác nhận.
3. **Phiếu kho xem/in**: tab mới "Phiếu kho" (danh sách phiếu đã ghi sổ: Xem / In); mã phiếu trong Sổ mở chi tiết phiếu + nút in; sau khi ghi sổ có nút "Xem / In phiếu" trên toast. Giấy phiếu A4: cửa hàng, mã/ngày, loại·lý do, PO, bảng dòng, tổng, 3 chữ ký. In/Lưu PDF qua hộp thoại in của trình duyệt.
Giả định: "phiếu" suy ra từ nhóm dòng sổ cùng mã PK-…; code thật cần bảng/nhóm `slip`.
