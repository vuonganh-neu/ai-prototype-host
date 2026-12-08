# SPEC-NOTES — Đo mắt và Toa kính v5 (`v5-header-parity-customer-combobox`, phase P05)

> v5 so với v4: (1) header giống màn 01/03 (Đơn mới, Zalo OA, Store Owner + Đăng xuất; bỏ select khách khỏi header); (2) chọn hồ sơ khách là ô nhập có gợi ý (tên/SĐT/mã, ↑↓ Enter Esc, tối đa 6 kết quả) đặt đầu nội dung. (3) 4 nút "Ca 1–4" là khách mẫu chỉ để demo: chuyển lên thanh MOCKUP tối phía trên (như màn 06), ngoài vùng thiết kế ứng dụng. Phần còn lại giữ nguyên v3/v4. Nội dung bên dưới là ghi chú gốc của v3.

# SPEC-NOTES — Đo mắt và Toa kính v3 (`v3-guided-exam-flow`, phase P05)

> Bản NHÁP chờ review, chưa seal. Dựa trên `v2-clinical-rx-sheet` (đã chốt). Mọi mốc nghiệp vụ ghi "GIẢ ĐỊNH" là chờ KTV khúc xạ / chủ cửa hàng xác nhận, chưa phải quyết định đã chốt.

## 1. Đối chiếu quy trình tham khảo của chủ dự án
Quy trình đề xuất: (1) đo máy tự động lấy số 2 mắt; (2) thử kính từ số máy, đo PD và thông số cần thiết; (3) đo thị lực có kính/không kính, kết luận, ký toa.

**Kết luận: khớp với thực hành quốc tế và mô tả nghề tại Việt Nam; giữ làm 3 bước (stepper).** Bổ sung nhỏ so với bản tham khảo:
- Trước bước 1: hỏi/ghi **kính đang đeo** (đo bằng máy đo tròng), để so độ cũ-mới. Làm tuỳ chọn trong bước 1.
- Thị lực **không kính** thường được ghi trước khi thử kính trong thực tế; mockup gom nhập ở bước 3 để KTV không phải quay lại nhiều lần (GIẢ ĐỊNH: có thể tách thành thao tác ở bước 1 nếu KTV muốn).
- Cân bằng hai mắt (binocular balance) là bước kỹ thuật của KTV, không lưu thành trường dữ liệu riêng.
- Số đo máy chỉ là điểm xuất phát; số thử kính (chủ quan) là số vào toa. Nút "Lấy số từ máy" chép sang để chỉnh.

## 2. Nguồn tra cứu (mức tin cậy ghi theo từng nguồn)
| Nguồn | Dùng để kết luận | Tin cậy |
|---|---|---|
| CareerLink — Kỹ thuật viên khúc xạ nhãn khoa (careerlink.vn/cam-nang-viec-lam/tu-van-nghe-nghiep/ky-thuat-vien-khuc-xa-nhan-khoa) | KTV vận hành autorefractor lấy thông số ban đầu, đo thị lực bằng bảng, phối hợp kính thử để tinh chỉnh | Trung bình (bài nghề nghiệp, không phải văn bản pháp quy) |
| Thông tư 14/2021/TT-BYT (luatvietnam.vn) | Chức danh/tiêu chuẩn viên chức khúc xạ nhãn khoa: thực hiện kỹ thuật khúc xạ, điều chỉnh tật khúc xạ, chỉnh kính | Cao về chức danh; KHÔNG mô tả từng bước kỹ thuật |
| Tìm kiếm văn bản Bộ Y tế về quy trình đo khúc xạ khách quan/chủ quan/thử kính | **Không tìm thấy** quy trình kỹ thuật chính thức của Bộ Y tế cho cửa hàng kính | Ghi nhận khoảng trống; cần người có chuyên môn đối chiếu thêm |
| Nghị định 96/2023/NĐ-CP, Điều 57 (qua bài tư vấn thủ tục ketoanthuanthien.vn; chưa đọc được văn bản gốc) | Cơ sở kính thuốc có đo tật khúc xạ cần thiết bị: máy đo khúc xạ tự động, bảng thử thị lực, máy/dụng cụ đo PD, hộp kính thử | Thấp-trung bình (nguồn thương mại); trùng với BR-15 của `BUSINESS-REVIEW.md` |
| TCVN 8296:2009 (≡ ISO 8624:2002) — gọng kính, hệ thống đo và thuật ngữ (thuvienphapluat.vn) | Thuật ngữ kích thước gọng cho phần thông số lắp | Cao về tên tiêu chuẩn; toàn văn cần trả phí, chưa đọc |
| Nguồn lâm sàng quốc tế (Iowa Eye Forum, nghiên cứu Clin Ophthalmol 2019, PMC11020990) | Khúc xạ chủ quan bắt đầu từ số khách quan; tinh chỉnh từng mắt rồi cân bằng hai mắt; số khách quan khác chủ quan ở mức nhất định | Trung bình |
| Gói nghiệp vụ dự án `BUSINESS-REVIEW.md` (BR-01…BR-17), ADR-003 | Trường toa bắt buộc, quy ước trụ, ngưỡng chuyển tuyến, vòng đời toa | Theo trạng thái trong gói (nhiều mục 🔶) |

Không tìm được: tiêu chuẩn TCVN riêng cho phương pháp đo khúc xạ tại cửa hàng; mẫu phiếu đo/toa do Bộ Y tế ban hành (khớp BR-15: không có).

## 3. Thiết kế luồng
Chọn **Loại khám** trước, hệ thống ẩn/hiện trường. Stepper 3 bước, mỗi bước có hướng dẫn nằm trước ô nhập; việc còn thiếu hiện thành danh sách "Cần làm / Lưu ý" kèm cách sửa (không dùng mã lỗi).

| Trường / khối | Cận-viễn-loạn | Đa tròng/lão thị | Trẻ em | Kính áp tròng | Toa ngoài |
|---|---|---|---|---|---|
| Bước 1 đo máy (SPH/CYL/AXIS) | có, được bỏ qua | có | có + cảnh báo cận giả | có | bỏ qua mặc định; thay bằng "Tiếp nhận toa ngoài" (quy ước trụ, nơi cấp) |
| Kính đang đeo | tuỳ chọn | tuỳ chọn | tuỳ chọn | tuỳ chọn | ẩn |
| K1/K2 | ẩn | ẩn | ẩn | **hiện** | ẩn |
| Bước 2 SPH/CYL/AXIS thử kính | có | có | có | có | có (nhập theo quy ước toa gốc, hiện song song dạng trụ âm) |
| ADD, độ gần tự tính, PD gần | ẩn | **hiện** (ADD bắt buộc) | ẩn | ẩn | theo mục đích |
| PD từng mắt | khuyến nghị | **bắt buộc** | khuyến nghị | khuyến nghị | khuyến nghị |
| Thông số lắp (gọng, BVD, góc nghiêng, góc ôm, chiều cao tâm) | ẩn | **hiện** (mục đích đa tròng/văn phòng) | ẩn | ẩn | theo mục đích |
| Lăng kính + cơ sở | thu gọn "hiếm gặp" | thu gọn | thu gọn | thu gọn | thu gọn (thường có) |
| Hiệu lực mặc định | 12 tháng | 12 | 6 | 12 | 12 |
| Thị lực không kính/có kính, hai mắt | có | có | có | có | có |
| Lỗ kim (pinhole) | chỉ khi BCVA dưới 7/10 | idem | idem | idem | idem |
| Thang thị lực | mặc định thập phân VN, đổi trong "Đổi thang thị lực" | idem | idem | idem | idem |

**Đã bỏ khỏi luồng chính** (so v2/yêu cầu): nhãn áp (IOP), cover test, biên độ điều tiết, NRA/PRA, tiền sử bệnh chi tiết, axial length. Giữ cờ chuyển tuyến + lý do. Toa kính áp tròng (BC/DIA/hãng/lô) KHÔNG nằm trong mockup này: chỉ ghi K1/K2 (GIẢ ĐỊNH: chủ cửa hàng chốt phạm vi kính áp tròng, BR-22).
Dữ liệu còn lại đủ cho Lab và chọn tròng: SPH/CYL/AXIS (trụ âm), ADD, PD, thông số lắp, lăng kính + cơ sở, mục đích dùng kính, hiệu lực, người ký.

## 4. Giữ nguyên
Khung điều hướng (sidebar, header, ⌘K, footer) y bản chốt. Split-view PRJ-002: trái là phiếu khám, phải là biểu đồ SE + lịch sử toa. Ràng buộc từ ADR-003: trụ âm cho Lab, bước 0.25 D, trục 1–180, BCVA dưới 7/10 bắt buộc bật cờ chuyển tuyến + lý do mới ký, người ký có chứng chỉ, toa đã ký bất biến (sửa = bản mới + lý do), disclaimer "Kết quả đo khúc xạ, không phải chẩn đoán bệnh lý".

## 5. Sửa lỗi căn lệch text / select / checkbox (áp dụng toàn site)
Nguyên nhân: checkbox/radio là phần tử inline không đặt cùng dòng cơ sở với chữ; select/input khác chiều cao và line-height giữa trình duyệt. Cách sửa dùng trong `styles.css` (mục "V3"):
- Chip lựa chọn: `display:inline-flex; align-items:center; gap:8px; min-height:40px`; ô tick `width/height:18px; margin:0; flex:none; accent-color`; chữ nằm trong `<span>` khối.
- Mọi `input`/`select` cùng `height:40px; line-height:1.25; padding:0 12px; font-size:14px`; `select` dùng `appearance:none` + mũi tên nền SVG, padding phải 32px để chữ không lệch.
- Nhãn trường: `display:block; margin-bottom:6px; line-height:1.3` cho mọi `label` phía trên control.
- Ô nhập trong bảng: `width:100%`, số căn phải, dùng `aria-label` thay cho nhãn thấy được.

## 6. Giả định chờ KTV / chủ cửa hàng xác nhận
1. Quy trình 3 bước + bổ sung kính đang đeo là đúng với cửa hàng thật; thị lực không kính ghi ở bước 3 có chấp nhận được không.
2. Ngưỡng ADD cảnh báo +0.75…+3.50 D; chặn khi đa tròng ngoài khoảng (ADR/BR-09 là gợi ý).
3. Mặc định BVD 12 mm, góc nghiêng 9°, góc ôm 5° khi chưa đo được (BR-13: thông lệ 7–12° nghiêng).
4. Trẻ cận tăng nhanh hơn 0.50 D/năm thì gợi ý chuyển tuyến (ngưỡng tạm); trẻ dưới 18: hiệu lực 6 tháng (DEC-007).
5. Số đo khác số máy từ 1.00 D trở lên thì nhắc kiểm tra lại (ngưỡng tạm, chỉ cảnh báo).
6. Hai mắt lệch SE từ 2.00 D: cảnh báo, không chặn (DEC-008).
7. Phạm vi kính áp tròng: chỉ ghi K1/K2; toa kính áp tròng riêng chưa thiết kế.
8. Hiệu lực chọn được 1/3/6/9/12 tháng, chỉ rút ngắn (ADR-003).
9. PD gần phải nhỏ hơn PD xa tổng (chặn); PD trung gian của kính văn phòng chưa có ô riêng ở bản này (v2 có): cần KTV cho biết có dùng không.
10. Người ký và cấu hình chứng chỉ giữ như v2 (dữ liệu mẫu).

## 7. Xem nhanh khi review
URL hash hỗ trợ: `#case=CUS-02&step=3&type=MULTI` (4 ca mẫu: Cận+Loạn, Đa tròng, Toa BV +CYL, Trẻ em). Thử: đổi Loại khám, nhấn "Lấy số từ máy", bỏ trống PD rồi Ký toa để xem hướng dẫn, đặt thị lực có kính dưới 7/10 để thấy chặn ký, ký rồi "Tạo bản sửa đổi".

## Thay đổi v4 so với v3 (bản in)
- Bản in là **drawer căn phải** (đầu: mã toa + tên phiếu + "In phiếu" + đóng; chân: trạng thái + Đóng + "In / Lưu PDF"), khớp màn 01/03, không còn popup giữa màn.
- Nội dung bản in là **phiếu chỉ-đọc dựng lại từ màn nhập liệu**: chỉ giá trị đã chọn/nhập; không nút, ô nhập, các lựa chọn khác. Thứ tự: khách → loại khám/mục đích → 1. số đo máy → 2. toa kính + PD (+ADD, lăng kính, thông số lắp khi có) → 3. thị lực (bảng OD/OS/Hai mắt × không kính/có kính/lỗ kim) → kết luận tự tính → chuyển tuyến → hiệu lực, chữ ký.
- Khi in/Lưu PDF chỉ phần giấy được in (A4), ẩn toàn bộ shell.
- Bước 3 bổ sung ô **Hai mắt – Không kính** (lấp ô trống cạnh OS); bản in hiển thị đủ OD/OS/OU × không kính/có kính. Ô này chỉ lưu và in, không tham gia quy tắc chặn/chuyển tuyến.

## Câu hỏi mở
- **Ngưỡng chuyển tuyến 7/10:** hiện là *giả định* (DEC-008, BR-16: "ngưỡng cần bác sĩ/KTV xác nhận"), chưa có văn bản pháp quy nào được xác nhận quy định cứng 7/10. Có muốn cập nhật 7/10 thành 4/10 không? Để giai đoạn sau xử lý cùng KTV/bác sĩ; mockup giữ nguyên 7/10.
