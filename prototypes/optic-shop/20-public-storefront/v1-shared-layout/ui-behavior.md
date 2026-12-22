# 20 · Cửa hàng trực tuyến

Mốc thiết kế `v1-shared-layout`.

Tìm sản phẩm theo nhu cầu, so sánh giá rồi xem chi tiết hoặc thử gọng. Các bộ lọc cùng tác động lên danh sách.

## 1. Mở nhanh để thử

- [Mở màn 20](index.html) · Gõ **Matsuda**, sau đó **zzz** và bấm **Đặt lại lọc**.
- Cuộn cuối lưới, bấm **Xem thêm sản phẩm** hai lần khi không lọc.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Cách mở | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Đầu trang | Mở trang | Cuộn đến danh mục hoặc chọn lối tắt |
| S1 | Danh mục và lọc | Chọn một nhóm sản phẩm | Đặt lại lọc hoặc mở sản phẩm |
| S2 | Lưới và điều hướng | Có sản phẩm khớp | Chọn thẻ hoặc nút thử |

## 3. S0 · Đầu trang

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Ba nhu cầu | Thử Gợi ý Combo theo Ngân sách, Phòng thử kính ảo và Mở Sổ Kính cá nhân | Lần lượt mở tư vấn, thử gọng và khu tra cứu / sổ kính. Quay lại sau mỗi lượt |

## 4. S1 · Danh mục và lọc

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Danh mục | Chuyển từ Gọng kính sang Tròng kính rồi Tất cả sản phẩm | Nút chọn sáng, số kết quả và lưới thay đổi theo nhóm |
| Từ khóa | Gõ titanium, thử lại bằng tên thương hiệu hoặc một phần mã hàng | Lọc ngay khi gõ, không phân biệt hoa thường. Xóa để bỏ điều kiện chữ |
| Dáng mặt và giá | Chọn mặt vuông, nhập giá từ 1000000 đến 1500000 | Chỉ giữ mẫu khớp cả dáng mặt và khoảng giá. Hai đầu khoảng đều được tính |
| Rỗng | Nhập giá tối thiểu cao hơn giá tối đa hoặc tìm zzz | Hiện **Không tìm thấy sản phẩm phù hợp.** Nút xem thêm ẩn. Đặt lại để bỏ nhóm, chữ, giá, dáng mặt và thứ tự |

## 5. S2 · Lưới và điều hướng

| Tình huống | Cách kích hoạt | Phản hồi cần quan sát |
|---|---|---|
| Sắp xếp | Đổi thứ tự theo giá rồi theo tên | So hai thẻ đầu khi đảo chiều. Thứ tự áp dụng trước khi chia lượt hiển thị |
| Mở rộng | Bấm xem thêm khi có hơn 8 kết quả | Mỗi lần hiện thêm tối đa 8 thẻ. Hết kết quả thì nút biến mất. Đổi bộ lọc hoặc thứ tự trở về lượt đầu |
| Xem chi tiết | Bấm thân thẻ hoặc Tab đến thẻ rồi Enter | Mở chi tiết kèm mã sản phẩm |
| Thử gọng | Bấm nút thử trên thẻ có hỗ trợ | Mở phòng thử với mã sản phẩm, không đi qua trang chi tiết |

## 6. Kiểm tra trước khi duyệt

- [ ] Kiểm tra số khớp với các điều kiện và khôi phục từ lưới rỗng.
- [ ] Phân biệt mở thẻ và thử kính bằng nút con.
- [ ] Trên điện thoại thử cuộn từ bộ lọc đến nút xem thêm.
