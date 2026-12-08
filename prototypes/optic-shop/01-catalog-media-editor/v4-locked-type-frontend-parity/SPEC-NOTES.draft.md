# SPEC-NOTES (NHÁP) — Thêm/sửa sản phẩm · `v4-locked-type-frontend-parity`

> UI đã được chủ dự án xem và chốt ngày 2026-12-08 cho Màn 01 Phase 05. Tạo từ `v3-type-aware-stock-tiers` theo phản hồi của người dùng (mục 0). Nền: `v2-variants-lens-matrix` (shell, PRJ-001..004 giữ nguyên). Persona `operator-admin`, domain `02-management-saas`.
> Mọi giá trị số / quy tắc nghiệp vụ dưới đây là **giả định thiết kế**, cần KTV / chủ cửa hàng xác nhận (xem mục 6).

## 0. Thay đổi so với v3 (phản hồi người dùng, 2026-12-08)
1. **Header đồng bộ frontend đang chạy**: vùng phải = nút primary “+ Đơn mới” · chuông Zalo OA có đếm · ô vai trò (avatar “Q”, “Store Owner (Admin)”, nút “Đăng xuất”). Bỏ “Sửa mẫu Tròng kính” và “Thêm sản phẩm” khỏi header: “Thêm sản phẩm” chuyển xuống góc phải khối tiêu đề trang (như frontend); các lối tắt xem mẫu (kể cả “Sửa mẫu Tròng kính”) gom vào một hàng riêng, chỉ có ở mockup.
2. **Phân trang như `OpticPagination`**: “Hiển thị a–b / n bản ghi” + ‹ 1 2 … ›, 8 dòng/trang (bằng `pageSize` frontend); đổi lọc/tìm kiếm thì về trang 1.
3. **Cột Thao tác như frontend**: hai nút nhỏ “Sửa” và “Ẩn” (kiểu nguy hiểm nhạt). “Ẩn” có hộp xác nhận, ẩn sản phẩm khỏi danh sách (giữ dữ liệu), có Hoàn tác trong toast.
4. **Sửa sản phẩm đã tạo → khóa Loại sản phẩm + Danh mục**: chỉ hiện thẻ loại hiện tại (nhãn “Đã khóa”) kèm ghi chú lý do; Danh mục là ô chỉ-đọc có biểu tượng khóa. Lý do: hai mục này quyết định trường thông số, biến thể, dải độ và tồn kho đã nhập. Chỉ khi **thêm mới** mới chọn được loại và danh mục. Muốn loại khác → tạo sản phẩm mới.
   - Ảnh hưởng tới mục 1 bên dưới: các quy tắc “đổi loại/danh mục có xác nhận”, “gọng 1 mẫu ⇄ có biến thể” chỉ áp dụng ở **form thêm mới**; ở form sửa không có thao tác đổi loại.
   - Câu hỏi mở cho chủ cửa hàng: khi tạo nhầm loại có cần lối thoát (ví dụ “nhân bản sang loại khác”)? Chưa thiết kế.

## 1. Hành vi theo loại sản phẩm
Form có thanh **Loại sản phẩm** (4 thẻ) đặt trên cùng; chọn loại quyết định nhóm trường hiển thị. Dải “Đang hiện / Đã ẩn” dưới thanh nói rõ trường nào bị ẩn vì sao.

| Loại | Danh mục chứa | Trường riêng hiển thị | Ẩn |
|---|---|---|---|
| Tròng kính | Tròng kính | Thiết kế tròng, chiết suất, chất liệu phôi, váng phủ, chế độ cung ứng (giữ tồn theo ma trận / đặt hãng), bảng dải độ SPH×CYL (giá + tồn từng dải), phụ phí Lab | Dáng gọng, kiểu viền, kích thước hiển thị, dáng khuôn mặt, biến thể màu/size |
| Gọng kính (1 mẫu) | Gọng kính, Kính mát, Kính đọc sẵn độ | Dáng gọng, kiểu viền, A-DBL-Càng-B-ED, trọng lượng, giới hạn độ, đệm mũi, màu gọng, dáng khuôn mặt, thẻ tính năng; giá + tồn **một mẫu** | Dải độ, váng phủ, bảng biến thể |
| Gọng có biến thể | Gọng kính, Kính mát | Như trên + bảng biến thể (màu, mã màu, size, SKU, giá, tồn từng biến thể, ảnh riêng ở tab 2) | Dải độ, váng phủ, giá/tồn một mẫu |
| Phụ kiện & khác | Kính áp tròng, Phụ kiện, Vật tư, Dịch vụ | Kính áp tròng: BC/DIA/độ ẩm/Dk·t/chu kỳ thay; còn lại: quy cách, xuất xứ; giá + tồn | Dáng gọng, dải độ, biến thể, dáng khuôn mặt |

Trường chung mọi loại: tên, SKU, thương hiệu, danh mục, giá vốn, định mức tồn tối thiểu. Với Tròng/Gọng-biến-thể, giá bán nằm ở dòng dải độ / biến thể (không có ô “Giá bán” chung), và nhãn giá vốn / tồn tối thiểu đổi theo ngữ cảnh (“/ đôi”, “/ dải”, “/ biến thể”).
- Danh mục chỉ có 1 lựa chọn trong loại (Tròng) → hiện dạng chỉ-đọc, không phải select.
- Đổi loại/danh mục có xác nhận vì thông số cũ bị đặt lại. Gọng 1 mẫu ⇄ có biến thể cùng danh mục **không** đặt lại thông số; về 1 mẫu mà có >1 biến thể thì xác nhận (giữ giá+màu biến thể đầu, cộng gộp tồn).
- “Dáng khuôn mặt” và “Thẻ tính năng” (ảnh hiện trạng 01) chỉ thuộc gọng/kính mát; thẻ UV400 / phân cực chỉ cho Kính mát; đặc tính tròng nằm ở “Váng phủ”.
- “Kích thước hiển thị” của gọng 1 mẫu là trường **tự ghép** từ A-DBL-Càng (chỉ đọc).

## 2. Quy tắc dải độ (SPH × CYL)
- Mỗi dòng là một **hình chữ nhật** trên lưới SPH×CYL, bước 0.25 D, đóng hai đầu (Từ ≤ Đến). SPH −20.00…+20.00; CYL −8.00…0.00 (quy ước CYL âm).
- **Không được chồng lấn** hai dòng (hai khoảng đều giao nhau ở cả SPH lẫn CYL). Chặn lưu, nhưng chỉ báo bằng tiếng Việt và vùng gạch đỏ — **không** hiện mã kỹ thuật (`TIER_OVERLAP` chỉ dùng ở API/log).
- **Khoảng hở** (cùng dải CYL, dòng sau bắt đầu cách dòng trước > 0.25 D) chỉ là **cảnh báo** (không chặn lưu): có thể cố ý chưa kinh doanh dải đó.
- Guide: khung “Hướng dẫn nhập dải độ” (mặc định mở; nhớ trạng thái đóng/mở) giải thích SPH, CYL, bước 0.25, ví dụ hợp lệ 3 dòng nối tiếp và nút “Dùng ví dụ này để bắt đầu” khi bảng trống.
- **Bản đồ phủ dải độ** (SVG, cập nhật ngay khi gõ): trục ngang SPH, trục dọc CYL; ô màu = dải hợp lệ (số = dòng, bấm để nhảy tới dòng); **gạch đỏ chéo** = chồng lấn; **gạch vàng nét đứt** = khoảng hở; **chấm xám** = chưa kinh doanh. Không chỉ dựa vào màu (có số, hoa văn, chú giải, tooltip, aria-label; bảng bên dưới là bản tương đương dạng chữ).
- **Gợi ý dải kế tiếp**: “+ Thêm dải độ (gợi ý)” và hai nút dưới bản đồ — (a) kéo tiếp SPH từ mép ngoài cùng của dải CYL hiện tại, bề rộng 2.00 D, cùng CYL, giá = giá dòng gốc, tồn 0; (b) dải loạn kế tiếp với cùng SPH, bề rộng 2.00 D, tối đa −8.00. Tự bỏ qua vị trí đang bị chiếm.
- **Sửa nhanh chồng lấn**: tối đa 3 nút, mỗi nút chỉ xuất hiện khi thật sự hết chồng lấn (ví dụ “Dời dòng 2 bắt đầu từ SPH −3.50”, “Thu dòng 1 kết thúc ở SPH −4.25”, hoặc xóa dòng — có Hoàn tác). **Lấp khoảng hở** thêm dòng với giá = trung bình hai dòng liền kề (cần người kiểm lại).
- Lỗi từng dòng hiện ngay dưới dòng đó (ví dụ “Trùng với dòng 2 ở SPH −4.00 → −3.75 × CYL −2.00 → 0.00”); banner khi bấm Lưu gom lại bằng lời thường.
- Tinh chỉnh tương tác: gõ số **không** làm mất focus (dựng lại bảng sau khi rời ô và giữ focus), Tab đi qua các ô tồn liên tục.

## 3. Tồn kho theo dải độ / biến thể
Nguyên tắc (giả định, thống nhất với màn Kho hàng & Giao dịch): **tồn chỉ thay đổi bằng phiếu kho** để có lịch sử đối chiếu.
- **Sản phẩm mới**: cột “Tồn đầu kỳ” nhập trực tiếp từng dải / biến thể / sản phẩm; có ô “Điền nhanh tồn đầu kỳ cho mọi dải”. Khi Lưu, hệ thống ghi **phiếu Nhập đầu kỳ** cho từng dòng có tồn > 0.
- **Sản phẩm đã có**: cột “Tồn hiện tại” chỉ đọc + nút **± Phiếu kho** mở hộp thoại lập phiếu nhanh (Nhập từ NCC / Điều chỉnh tăng / Điều chỉnh giảm / Xuất hủy; số lượng, PO hoặc lý do; xem trước “Tồn sau phiếu”; chặn xuất quá tồn bằng câu thân thiện). Phiếu có hiệu lực ngay, độc lập với nút Lưu sản phẩm. Liên kết “mở màn Kho hàng & Giao dịch” cho phiếu nhiều dòng (màn hình 2).
- Chế độ **Đặt hãng theo đơn** (Rx Order): không giữ tồn; cột tồn thay bằng nhãn “Đặt hãng”.
- Nhãn “Hết” / “Sắp hết” (dưới *tồn tối thiểu / dải*); tổng kết dưới bảng (“Tổng 5 dải · 58 đôi · 2 dải dưới mức tối thiểu”).
- Nhập kho có `tierId`/`variantId` (hoặc tương đương) do màn Kho bắt buộc chọn; ở đây nút ± Phiếu kho đã gắn sẵn dòng nên người dùng không phải chọn lại.

## 4. Sửa lỗi căn lệch text / checkbox / select (áp dụng toàn site)
Lỗi hiện trạng (ảnh 03): ô tick nằm cao hơn chữ trong chip; chữ trong select/input lệch dọc so với nhãn. Nguyên nhân: checkbox native baseline-aligned, control khác chiều cao, line-height không thống nhất. Cách sửa (xem khối “v3 ALIGNMENT FIX” cuối `styles.css`, có thể copy nguyên vào code thật):
1. **Một chiều cao control**: `.input, .select { height: 40px; line-height: 1.3; padding: 0 12px }`; trong bảng 34px; trên touch ≥ 44px (min-height cũ giữ).
2. **Select tự vẽ mũi tên** (`appearance:none` + chevron SVG, `padding-right: 34px`) để chữ không bị lệch bởi native chrome.
3. **Chip / toggle**: `display:inline-flex; align-items:center; gap:8px; line-height:1.3; min-height:38px`, nội dung `<span>` là `display:block`.
4. **Checkbox tự vẽ**: `appearance:none; flex:0 0 18px; width/height:18px; margin:0; display:inline-grid; place-content:center`, dấu tick bằng `clip-path`; có `:focus-visible`. Kiểm: tâm checkbox trùng tâm chữ (đo bằng getBoundingClientRect, lệch 0 px).
5. **Nhãn field**: `display:flex; align-items:center; min-height:18px; line-height:1.3`; các lưới `align-items:start` để ô cạnh nhau thẳng hàng dù nhãn dài/ngắn khác nhau (giữ nhãn ngắn một dòng).

## 5. Khác biệt chính so với v2
1. Thanh **Loại sản phẩm** + dải “Trường áp dụng”; thêm khái niệm **Gọng 1 mẫu** (không biến thể).
2. Thêm trường **Giá vốn**, **Định mức tồn tối thiểu**, **Dáng khuôn mặt**, **Thẻ tính năng** (từ app thật).
3. **Tồn theo dải độ** nhập được (đầu kỳ) hoặc điều chỉnh qua phiếu kho nhanh; tương tự tồn biến thể.
4. **Hướng dẫn + bản đồ phủ + gợi ý + sửa nhanh** cho dải độ; không còn thông báo kiểu mã lỗi.
5. Sửa căn lệch checkbox/select toàn form.
6. Shell và PRJ-001..004 không đổi (sidebar, header, ⌘K, drawer 940px, tab 1-2-3).

## 6. Giả định cần người xác nhận
- A1. Tồn kho chỉ đổi qua phiếu kho (đầu kỳ khi tạo; sau đó phiếu). Chủ cửa hàng có cho phép sửa trực tiếp ô tồn không?
- A2. Khoảng hở dải độ chỉ cảnh báo, không chặn lưu. Chồng lấn chặn lưu.
- A3. CYL ghi theo quy ước âm (−8.00…0.00). Cửa hàng có dùng CYL dương không?
- A4. Bề rộng dải gợi ý 2.00 D, bước 0.25 D; giá dải mới lấy theo dòng gốc; giá dải lấp hở = trung bình — cần KTV/chủ cửa hàng chốt (các số này chỉ là ví dụ).
- A5. Giá vốn tròng là một số trung bình/đôi ở cấp sản phẩm (không theo từng dải); định mức tồn tối thiểu theo dải/biến thể một con số chung.
- A6. Kính áp tròng, Kính đọc sẵn độ xếp vào nhóm “Phụ kiện & khác” / “Gọng kính” cho gọn; kế thừa các giả định B-04/B-05 chờ chuyên gia của v2.
- A7. Thẻ tính năng của gọng (Titanium, Siêu nhẹ, Ít gây dị ứng, Bản lề lò xo) và UV400/Phân cực cho kính mát là danh sách tạm; danh sách chính thức cần chủ cửa hàng chốt.
- A8. Số ví dụ dải độ trong hướng dẫn và dữ liệu mẫu là minh họa, không phải bảng giá thật.

## 7. Điều cần làm ở code thật (gợi ý)
- Áp khối căn chỉnh (mục 4) vào stylesheet dùng chung toàn site, rồi rà các màn khác.
- Ánh xạ lỗi API → câu tiếng Việt (`TIER_OVERLAP`, “tierId is required” …) ở tầng giao diện; không hiển thị mã.
- Hộp thoại phiếu kho nhanh dùng lại cùng API phiếu kho với màn Kho (một dòng, đã biết `variantId`/`tierId`).
