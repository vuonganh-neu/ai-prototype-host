# Next-Version Brief — optic-shop / 03-inventory-transactions (từ v4-piece-stock → version kế tiếp)

> Đầu vào BẮT BUỘC cho lần design tiếp theo. Sinh bởi `proto brief`; người dùng/AI điền cột **Quyết định**.
> ⚠️ File này được commit cùng kho mockup (có thể công khai): chỉ ghi *yêu cầu thiết kế*, **không** chép giá vốn/dữ liệu khách/quy tắc nghiệp vụ độc quyền hay trích dẫn nguồn dài. Chi tiết xem báo cáo ở `.ops/reviews/optic-shop/03-inventory-transactions/v4-piece-stock/` (không commit).
> Quyết định: `Adopt` (làm ở version tới) · `Defer` (để sau, ghi lý do) · `Reject` (không làm, ghi lý do). Không để trống mục BLOCKER/MAJOR.

- **Sinh lúc**: 2026-12-24 · **Nguồn**: human.md
- **Mục tiêu version tới** Giữ các trường và thao tác trong khung phiếu ở iPad 768 px khi chọn biến thể và nhập số lượng.

## 1. Giữ nguyên (đã tốt / đã chốt — không được phá khi sửa)
- **Khung điều hướng** (tên menu, icon, thứ tự, layout shell) lấy nguyên từ bản chốt gần nhất — chỉ đổi khi có yêu cầu rõ ràng ở mục 3.
- Giữ luồng lập, xem lại, hủy và tra cứu phiếu kho.

## 2. Việc cần làm — từ review AI (Tầng 1 + Tầng 2)
| ID | Mức | Nguồn | Nội dung | Quyết định | Lý do (nếu Defer/Reject) |
| :-: | :-: | :-: | :--- | :-: | :--- |
| — | — | — | (không có finding) | — | |

## 3. Phản hồi người dùng thật (Tầng 3)
- [2026-12-24] Ở iPad 768 px, sau khi chọn sản phẩm trên phiếu nhập hoặc xuất, vùng dòng hàng bị cắt khi chuyển đến ô số lượng.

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
~/.config/mockup/root/bin/proto new optic-shop 03-inventory-transactions v5-tablet-slip --phase P06 --notes "Giữ các trường và thao tác trong khung phiếu ở iPad 768 px khi chọn biến thể và nhập số lượng."
```
