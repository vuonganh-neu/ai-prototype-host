# Next-Version Brief — optic-shop / 27-lens-inventory (từ v1-stock-matrix → version kế tiếp)

> Đầu vào BẮT BUỘC cho lần design tiếp theo. Sinh bởi `proto brief`; người dùng/AI điền cột **Quyết định**.
> ⚠️ File này được commit cùng kho mockup (có thể công khai): chỉ ghi *yêu cầu thiết kế*, **không** chép giá vốn/dữ liệu khách/quy tắc nghiệp vụ độc quyền hay trích dẫn nguồn dài. Chi tiết xem báo cáo ở `.ops/reviews/optic-shop/27-lens-inventory/v1-stock-matrix/` (không commit).
> Quyết định: `Adopt` (làm ở version tới) · `Defer` (để sau, ghi lý do) · `Reject` (không làm, ghi lý do). Không để trống mục BLOCKER/MAJOR.

- **Sinh lúc**: 2026-12-24 · **Nguồn**: core-r2 (CHANGES_REQUESTED), business-r2 (APPROVE_WITH_NOTES), human.md
- **Mục tiêu version tới** Xếp bộ lọc gọn, mở được đủ lựa chọn, cuộn trang qua bảng đã phân trang và chuyển toa mẫu lên thanh demo.

## 1. Giữ nguyên (đã tốt / đã chốt — không được phá khi sửa)
- **Khung điều hướng** (tên menu, icon, thứ tự, layout shell) lấy nguyên từ bản chốt gần nhất — chỉ đổi khi có yêu cầu rõ ràng ở mục 3.
- Mỗi tab có chiều rộng tài liệu bằng viewport ở cả ba cỡ. Đo riêng bộ chọn để phát hiện C-04. Ô ma trận ở 390 px đạt 46 × 44 px. Bấm cách góc nhãn chọn 4 px đã chọn đúng dòng.
- Lint dòng 66 và cảnh báo tổng hợp về nhãn không tái hiện. Cả sáu checkbox lớp phủ và công năng có label bao với tên riêng. Token dùng chung có hiệu lực, đo được --accent-primary bằng #0F766E. Be Vietnam Pro và JetBrains Mono đã tải. Hai cảnh báo cỡ chữ đúng ở chú giải 11 px và nhãn tóm tắt 11,5 px, đều có từ rev1 và ngoài phần sửa.
- Đã thử tìm không khớp, lọc bên, lớp phủ, công năng, độ phủ, Hoya trái và lọc thiếu. Chọn hai trang cho 2 ô / 9 chiếc. Điền bảng 91 ô / 182 chiếc, điền cột 7 ô / 14 chiếc, kéo quét 2 ô × 3 và hủy đổi phạm vi vẫn giữ 6 chiếc. Excel báo mô phỏng.
- Nhập âm và xuất 999 khi tồn 1 bị chặn. Thu ngân và KTV khúc xạ bị khóa lập phiếu, Lab dùng được. Ghi mẫu trong hồ sơ tạm ở 768 px tạo PK-0001, sổ hiện 0 → 5 và mở được khung chi tiết 03. Đã đóng trình duyệt tạm.

## 2. Việc cần làm — từ review AI (Tầng 1 + Tầng 2)
| ID | Mức | Nguồn | Nội dung | Quyết định | Lý do (nếu Defer/Reject) |
| :-: | :-: | :-: | :--- | :-: | :--- |
| C-04 | MAJOR | T1 | `390 px › header › bộ chọn vai trò` — Bộ chọn bắt đầu ở x≈356 và rộng 135 px, mép phải tới x≈491. Chỉ khoảng 34 px nằm trong màn hình, nhân viên khó xác định vai trò khi nút lập phiếu bị khóa. Căn cứ Nielsen #1 và WCAG 1.4.10. Thu gọn hành động phụ để hiện trọn bộ chọn trong version mới của khung dùng chung theo REVIEW.md §9.2, đúng phần đã hoãn trong REVISIONS. | Defer | Khung dùng chung theo BUG-039, ngoài phạm vi hai màn trong lượt này. |
| C-06 | NIT | T1 | `390 px › Cần nhập › Chọn, styles.css:72–74` — Vùng bấm đã bao ô nhưng 9 nhãn đầu cao 43 px, nhãn cuối 43,5 px, còn dưới mục tiêu chạm 44 px của ui-ux-review §3 trục 4. Tăng chiều cao ô chứa thêm 1 px và đo lại vùng label sau khi tính viền. Không kết luận vi phạm WCAG về kích thước đích. | Adopt | Đã xử lý ở v1 rev3. Kế thừa vùng chạm 45 px. |

## 3. Phản hồi người dùng thật (Tầng 3)
- [2026-12-24] Xếp các bộ lọc Cần nhập cùng hàng trên desktop, kiểm tra iPad 768 px và menu Lớp phủ ở Cần nhập và Tra theo toa. Bỏ cuộn dọc riêng của bảng đã phân trang. Chuyển ca thử toa viễn lên thanh demo.

## 4. Ý tưởng cải tiến (xếp theo tác động/công sức)
| ID | Ý tưởng | Tác động | Công sức | Quyết định |
| :-: | :--- | :-: | :-: | :-: |
| — | (không có) | — | — | — |

## 5. Câu hỏi còn mở / cần chuyên gia
- <từ mục "Câu hỏi cho chuyên gia thật">

## 6. Bài học đáng ghi (`proto learn`)
- [ ] <lỗi lặp ≥ 2 lần → đề xuất quy tắc, nêu phạm vi project/domain/persona/core>

## 7. Lệnh khởi tạo version tới
```bash
~/.config/mockup/root/bin/proto new optic-shop 27-lens-inventory v2-filter-layout --phase P06 --notes "Xếp bộ lọc gọn, mở được đủ lựa chọn, cuộn trang qua bảng đã phân trang và chuyển toa mẫu lên thanh demo."
```
