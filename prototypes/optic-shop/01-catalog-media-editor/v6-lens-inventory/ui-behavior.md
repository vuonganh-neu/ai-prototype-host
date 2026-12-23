# 01 · Quản lý sản phẩm, ảnh và mô tả Website

**Bản nháp P06** · `v6-lens-inventory` · Mô tả bản mockup hiện tại sau khi tách tab.

Người quản lý có thể sửa thông số, đổi ảnh theo màu và xem nội dung khách sẽ thấy trước khi lưu. Ba tab cùng sửa một bản nháp. Hai việc cần phân biệt khi thử là **ẩn sản phẩm với ngừng đăng Website** và **lưu sản phẩm với ghi phiếu kho**.

## 1. Mở nhanh để thử

Mở các liên kết dưới đây trong bản mockup được phục vụ qua HTTP. Nếu đang đọc tài liệu ngoài trình xem mockup, mở màn 01 rồi dùng tên sản phẩm hoặc nút tương ứng. Mỗi liên kết khởi tạo lại dữ liệu mẫu. Muốn kiểm tra thay đổi vừa thực hiện, hãy thao tác tiếp trong cùng trang.

| Muốn xem | Mở trực tiếp | Thử ngay |
|---|---|---|
| Danh sách | [6 sản phẩm ban đầu](index.html) | Tìm `8801`, sau đó tìm `zzz` để thấy bảng trống |
| Lỗi nhập liệu | [Sản phẩm mới](index.html?productId=new) | Bấm **Lưu sản phẩm** khi tên và SKU còn trống |
| Đổi màu và góc ảnh | [Ảnh gọng Titanium](index.html?productId=PRD-01&tab=media) | Chuyển từ Xám Titan mờ sang Đen Nhám, thử góc 45° |
| Nội dung chưa duyệt | [Mô tả tròng Essilor](index.html?productId=PRD-02&tab=web-description) | So sánh hộp KTV ở cuối tab với **Xem trước Website** |
| Xem trước có ảnh | [Gọng Titanium](index.html?productId=PRD-01&preview=true) | Chọn Vàng Hồng Champagne và quan sát SKU, giá, tồn và ảnh |
| Xem trước trống | [Gọng mới](index.html?productId=new&preview=true) | Chọn lần lượt bốn góc, đóng để trở về bản nháp |
| Dải độ, phiếu kho | [Tròng Essilor](index.html?productId=PRD-02) | Bấm số chiếc của một dải để mở ma trận của dải đó |
| Trường theo loại | [Gọng không viền](index.html?productId=PRD-03) · [Áp tròng](index.html?productId=PRD-04) · [Kính đọc](index.html?productId=PRD-05) · [Nước rửa](index.html?productId=PRD-06) | So sánh các khối thông số, vị trí nhập giá và cách hiển thị tồn |

**Hai tình huống chỉ cần một lần bấm trên thanh demo** — **Thêm tròng mới** mở bảng dải độ rỗng. **Xem mẫu dải độ chồng lấn** mở bảng có sẵn cả lỗi và cảnh báo. Thanh này còn có lối tắt đến tròng kính, kính áp tròng và gọng không viền. Chọn mẫu khác sẽ thay bản nháp đang mở. Tải lại trang để bắt đầu lại, kể cả sau khi ghi kho.

## 2. Cây giao diện và cách quay lại

| Mã | Vùng hiển thị | Khi nào xuất hiện | Cách ra hoặc chuyển tiếp |
|---|---|---|---|
| S0 | Danh sách, tìm kiếm, bộ lọc, phân trang | Mở màn | Thêm, sửa hoặc ẩn một dòng |
| S1 | Khung sửa trượt từ phải, nền trang tối lại | **+ Thêm sản phẩm** hoặc **Sửa** | Lưu, Hủy, ×, bấm nền hoặc Esc |
| S1a | Tab 1 · Thông tin, biến thể và thông số | Mặc định khi mở khung, hoặc khi lưu lỗi | Chuyển tab, mở phiếu kho hoặc xem trước |
| S1b | Tab 2 · Ảnh theo biến thể và Video 360° | Chọn tab 2 | Đổi màu, cập nhật ảnh hoặc video |
| S1c | Tab 3 · Mô tả Website | Chọn tab 3 | Sửa từng khối, xem bản hẹp hoặc bản rộng |
| S2 | Hộp xem trước phủ lên S1 | **Xem trước Website** ở bất kỳ tab nào | ×, nền tối hoặc Esc trở về đúng tab |
| S3 | Hộp xác nhận trên S0 hoặc S1 | Ẩn, đổi loại, đổi danh mục, gộp biến thể, bỏ thay đổi | Xác nhận hoặc hủy. Esc và bấm nền tương đương hủy |
| S4 | Phiếu kho nhanh trên S1a | **± Phiếu kho** của hàng đã tạo | Ghi sổ, **Hủy** hoặc Esc |
| S5 | Thông báo ngắn ở góc dưới bên phải | Sau thao tác hoặc khi nhập sai | Tự ẩn sau khoảng 3,2 giây, hoặc 6 giây khi có **Hoàn tác** |

Trong S1, đầu khung giữ tên sản phẩm, nút xem trước và đóng. Bên dưới là thông báo lỗi nếu có, ba tab và vùng nội dung cuộn. Cuối khung có lựa chọn đăng Website, dấu **Chưa lưu thay đổi**, **Hủy** và **Lưu sản phẩm**. Khi chuyển tab, vùng nội dung trở về đầu. Khi cập nhật trong cùng tab, khung cố giữ vị trí cuộn.

## 3. S0 · Danh sách

- **Đọc một dòng.** Ảnh đại diện lấy từ góc chính diện của biến thể đầu tiên có ảnh hoặc ảnh chính của sản phẩm. Xem tên, SKU, thương hiệu, màu, danh mục, thông số, số mục ảnh/video, giá, tồn, trạng thái Website và thao tác. Gọng có nhiều mức giá hiện khoảng giá. Tròng có nhiều mức giá hiện “Từ” mức thấp nhất. Tồn cộng theo biến thể hoặc theo chiếc ở từng độ. Tròng đặt hãng hiện số ngày.
- **Lọc kết hợp.** Thử tên, SKU chính, thương hiệu, danh mục, màu hoặc SKU biến thể như `frm-ti-8801-rgd`. Tìm kiếm bỏ qua hoa thường. Chọn thêm danh mục và trạng thái Web để thu hẹp kết quả. Các nút danh mục đếm sản phẩm chưa ẩn. Đổi bộ lọc đưa về trang 1. Khi không có kết quả, thông báo trống thay các dòng và thanh phân trang biến mất. Xóa từ khóa, chọn **Tất cả** và **Mọi trạng thái Web** để khôi phục.
- **Chỉ bán tại quầy.** Sửa gọng Titanium, bỏ chọn **Hiển thị công khai trên Website**, lưu rồi lọc **Chỉ bán tại quầy**. Sản phẩm vẫn sửa được. Bật và lưu lại để chuyển về **Đang đăng Website**. Kính đọc là mẫu có sẵn ở trạng thái chỉ bán tại quầy.
- **Ẩn hẳn khỏi danh sách.** Chọn **Ẩn**. Thử **Giữ lại**, rồi mở lại và chọn **Ẩn sản phẩm**. Dòng biến mất, số đếm giảm. Bấm **Hoàn tác** trên thông báo để đưa dòng trở lại. Nếu bỏ lỡ, tải lại để khôi phục dữ liệu mẫu.
- **Trang 2.** Mỗi trang có 8 dòng. Từ 6 mẫu, thêm 3 sản phẩm theo mục 4 với các SKU khác nhau. Bỏ mọi lọc, chọn **2** hoặc **›** để thấy dòng 9. Thử **‹** để quay lại. Nút trước bị khóa ở đầu và nút sau bị khóa ở cuối.

## 4. S1 · Bản nháp, lỗi và lưu thành công

1. Tạo mới. Mặc định là gọng có một biến thể Đen Bóng, SKU biến thể `FRM-NEW-BLK`, tồn 5, chưa có ảnh. Nhấn **Lưu sản phẩm** ngay. Phía trên các tab xuất hiện tổng số lỗi và danh sách lý do. Tab 1 mở với chỉ dẫn cạnh các trường lỗi.
2. Điền tên “Gọng thử 1”. Tiêu đề khung đổi theo tên. Nhập SKU chính `frm-ti-8801` và lưu để thấy lỗi trùng SKU với sản phẩm có sẵn. Đổi thành `THU-01`, đổi cả SKU biến thể thành `THU-01-DEN`. Mã chính và mã biến thể đều phải riêng biệt, kể cả khi chỉ khác hoa thường.
3. Sang tab 2, bấm **Dùng ảnh mẫu** cho chính diện. Sang tab 3 thêm một đoạn. Mở S2 để xem tên, ảnh và đoạn vừa nhập trước khi lưu. Đóng S2, kiểm tra bản nháp vẫn còn.
4. Bấm **Hủy**. Chọn **Tiếp tục sửa** để giữ dữ liệu. Bấm **Lưu sản phẩm**. Khung đóng, thông báo nêu tên sản phẩm đã lưu, dòng mới nằm đầu danh sách khi không lọc và ở trang 1. Lặp lại với `THU-02` và `THU-03`, mỗi lần đổi cả mã biến thể.
5. Mở lại dòng vừa tạo. Đóng ngay khi chưa sửa sẽ không hỏi. Đổi tên rồi đóng và chọn **Bỏ thay đổi**. Mở lại để kiểm tra tên đã lưu vẫn còn. Ghi kho là ngoại lệ, xem mục 7.

Nếu lưu từ tab 2 hoặc 3 khi thiếu thông tin, khung vẫn chuyển về tab 1. Sửa xong bấm lưu lại để kiểm tra. Khi chỉnh sửa, **loại và danh mục đã khóa**. Muốn thử đổi loại, bắt đầu từ sản phẩm mới.

## 5. S1a · Điều gì thay đổi theo loại sản phẩm?

| Chọn khi tạo mới | Quan sát và thử |
|---|---|
| Gọng có biến thể | Chọn gọng kính hoặc kính mát. Giá và tồn nằm trên từng dòng màu/size. Thêm một dòng, sửa tên màu, mã màu, kích thước, SKU, giá và tồn. Sang tab 2 kiểm tra màu mới có bộ ảnh trống riêng |
| Gọng kính | Một mẫu có màu, giá và tồn chung. Chọn kính đọc sẵn độ để chuyển sang độ đọc, PD chuẩn và trọng lượng |
| Tròng kính | Chọn thiết kế, chiết suất, vật liệu, bật/tắt nhiều váng phủ và phụ phí Lab. Giá theo đôi, tồn theo chiếc tại từng độ |
| Phụ kiện & khác | Chọn kính áp tròng để xem loại, BC, DIA, dải độ, độ ẩm, Dk/t, chu kỳ và ghi chú lô. Phụ kiện, vật tư hoặc dịch vụ hiện quy cách và xuất xứ |

**Đổi loại hoặc danh mục.** Thử **Giữ nguyên** trước, rồi xác nhận đổi để thấy bộ trường và thông số mặc định của danh mục mới. Chuyển giữa hai kiểu gọng cùng danh mục với một biến thể không cần xác nhận. Khi có từ hai biến thể, chuyển về một mẫu sẽ hỏi **Chuyển sang gọng 1 mẫu?**. Chọn giữ biến thể hoặc gộp để xem giá và màu lấy từ dòng đầu, tồn bằng tổng các dòng.

**Gọng.** Thay A hoặc DBL để thấy khoảng PD được tính lại. Với A 49 và DBL 20, màn này hiện FPD 69 mm và khoảng 61–69 mm. Đổi sang không viền để hiện cảnh báo giới hạn độ, đổi lại có viền để ẩn. Thử chọn nhiều dáng mặt và tính năng, sau đó bỏ chọn. Kính mát có thêm thông tin chống UV.

**Biến thể.** Xóa một dòng rồi bấm **Hoàn tác** trên thông báo. Xóa hết và lưu để thử lỗi thiếu biến thể. Thử bỏ tên màu, để trống mã, dùng mã chính, lặp mã dòng trên hoặc dùng mã của sản phẩm khác. Lỗi nêu dòng cần sửa. Với ô tiền, bấm vào để sửa số thô, rời ô để xem lại định dạng phân nhóm.

### Các giá trị để thử lỗi khi lưu

Các giới hạn dưới đây mô tả phản hồi của bản mẫu. Mỗi lượt chỉ đổi một trường rồi lưu để nhận ra thông báo tương ứng.

| Nhóm | Ví dụ gây lỗi | Khoảng hoặc điều kiện được chấp nhận |
|---|---|---|
| Giá và tồn | Nhập định mức tối thiểu −1 hoặc tồn đầu kỳ −1 | Giá vốn, giá bán thông thường, tồn và định mức không âm. Giá mỗi đôi tròng phải lớn hơn 0 |
| Kích thước gọng | A 34, DBL 27, càng 119, B 61 hoặc ED 48 khi A 49 | A 35–68, DBL 12–26, càng 120–160, B 24–60, ED 40–72 mm và ED ≥ A |
| Gọng | Trọng lượng 3 hoặc giới hạn độ 16 | 4–80 g và giới hạn 1–15 D |
| Kính áp tròng | BC 7,9 hoặc DIA 15,1 | BC 8–9,2 mm, DIA 13,5–15 mm, độ ẩm 20–80%, Dk/t 10–200 |
| Kính đọc | PD 55 hoặc trọng lượng 81 | PD 56–70 mm, trọng lượng 4–80 g |
| Tròng đặt hãng | Nhập 31 ngày | 1–30 ngày |

## 6. S1a · Bảng và bản đồ dải độ tròng kính

Mỗi dòng ghép một khoảng độ cầu (SPH) với một khoảng độ loạn (CYL), giá theo đôi và tình trạng cung ứng. Trục ngang là SPH, trục dọc là CYL. Màu và số trên bản đồ liên kết với dòng trong bảng.

| Tình huống | Cách kích hoạt | Phản hồi và cách xử lý |
|---|---|---|
| Chưa có dải | Bấm **Thêm tròng mới** | Bảng trống, bản đồ chưa có vùng hợp lệ. Lưu bị chặn. Mở **Hướng dẫn nhập dải độ** và chọn **Dùng ví dụ này để bắt đầu** |
| Có đủ ba dải | Dùng ví dụ trên | Ba dải nối tiếp, tồn ban đầu 0. Nút dùng ví dụ biến mất. Thử thu/mở phần hướng dẫn |
| Chọn đúng dòng | Bấm một vùng màu hoặc dùng Tab đến vùng rồi Enter hay phím cách | Bảng cuộn đến dòng tương ứng, làm nổi dòng và đưa con trỏ vào ô nhập |
| Thêm và sắp xếp | Chọn một gợi ý hoặc **+ Thêm dải độ (gợi ý)**, sửa độ và giá rồi bấm **Sắp theo SPH** | Dòng mới được chọn. Bảng xếp theo SPH bắt đầu, sau đó CYL bắt đầu. Kiểm tra lại giá trước khi lưu |
| Sai giá trị | Thử SPH 0,1 hoặc 21, CYL 1, đảo Từ và Đến, giá 0 hoặc tồn âm | Dòng đỏ kèm lý do. SPH từ −20 đến +20, CYL từ −8 đến 0, cùng bước 0,25 D. Từ không vượt Đến. Rời ô hoặc lưu để xem lỗi |
| Chồng lấn | Bấm **Xem mẫu dải độ chồng lấn** | Hai dòng cùng chiếm SPH −4 đến −3,75 và CYL −2 đến 0. Vùng giao gạch đỏ, cả hai dòng báo lỗi, không lưu được. Chọn cách sửa nhanh nếu có, sửa tay hoặc xóa một dòng |
| Khoảng hở | Trong mẫu trên, xem khoảng giữa dải kết thúc ở −8 và dải bắt đầu ở −6 | Vùng gạch vàng ở SPH −7,75 đến −6,25. Chọn **Thêm dải lấp khoảng hở** rồi kiểm tra giá. Khoảng hở riêng lẻ chỉ cảnh báo |
| Phân biệt cảnh báo với lỗi | Mở lại mẫu chồng lấn. Đổi đầu **Đến** của dải −6…−3,75 thành −4,25 | Hết giao với dải bắt đầu ở −4, vẫn còn khoảng hở phía trước. Có thể lưu nếu không còn lỗi khác |
| Xóa và khôi phục | Xóa một dòng rồi bấm **Hoàn tác**. Sau đó thử xóa hết | Dòng được phục hồi khi hoàn tác. Nếu hết dòng, bảng trở về trạng thái trống và có thể dùng lại ví dụ |

**Tròng sẵn độ.** Mở Essilor, kiểm tra tổng 115 chiếc. Dải SPH −4 đến 0 có 47 chiếc tại hai tổ hợp mẫu. Bấm số chiếc để mở 27 đúng dải ở tab mới. Nút Kho tròng kính mở tổng quan năm dải của mã này. Tồn lấy từ dữ liệu 27 trong cùng trình duyệt. Giá ở 27 là giá mẫu, chưa đồng bộ thay đổi cấu hình. Thay đổi giá hoặc xóa dải không làm mất tồn của sản phẩm.

**Định mức.** Thử đổi mức chung sang 3, nhập 5 ở một dải. Xóa 5 để kế thừa 3. Nhập −1 hoặc 1,5 sẽ báo lỗi khi lưu. Ô có định mức riêng trong kho được ưu tiên. Chọn dùng chung hai mắt hoặc tách phải/trái để khai báo cách nhận diện hàng. Đây là cấu hình mẫu, không phân bổ lại lượng tồn.

**Sản phẩm mới.** Chọn Thêm tròng mới và dùng ví dụ ba dải. Kiểm tra 0 chiếc và các nút kho bị khóa. Mã mới chưa có kho mẫu. Liên kết hai chiều hiện dùng Essilor. Không điền tồn theo tổng dải.

**Đặt hãng theo đơn.** Chuyển chế độ cung ứng. Hiện thời gian chờ, cột trạng thái Đặt hãng, ẩn phân bên, định mức dải và lối vào kho. Chuyển lại để xem số chiếc.

## 7. S4 · Phiếu kho nhanh

Mở **± Phiếu kho** khi sửa một trong hai mẫu. Chọn nước rửa để thử tồn chung, gọng Titanium để thử một màu. Kiểm tra tên đối tượng và đơn vị trước khi ghi.

1. Mặc định nhập từ nhà cung cấp, số lượng 1, con trỏ ở ô số lượng. Ô tham chiếu ghi **Số chứng từ / PO**. Chuyển sang điều chỉnh tăng, điều chỉnh giảm hoặc xuất hủy để thấy nhãn **Lý do** và phép tính tồn sau thay đổi.
2. Chọn giảm, nhập số lớn hơn tồn. Tồn dự kiến âm được nhấn mạnh. **Ghi sổ kho** giữ hộp mở và báo số có thể xuất. Thử 0 hoặc 1,5 để xem lỗi số nguyên từ 1 trở lên. **Hủy** hoặc Esc để thoát mà chưa ghi.
3. Với Xám Titan mờ còn 8 chiếc, thử giảm 1. Khi ghi, hộp đóng, thông báo hiện mã XK, lượng thay đổi và tồn mới 7. Tăng lại 1 để thấy mã NK. Dòng tương ứng và tổng tồn danh sách thay đổi.
4. **Phân biệt với lưu sản phẩm.** Sửa tên rồi ghi một phiếu cho biến thể đã có. Hủy sửa và chọn bỏ thay đổi. Mở lại, tên cũ được giữ nhưng tồn đã ghi vẫn thay đổi trong phiên này.
5. Chọn liên kết lập phiếu nhiều dòng. Hộp đóng và hiện thông báo hướng dẫn. Bản mẫu không lập phiếu nhiều dòng tại đây.

## 8. S1b · Ảnh theo biến thể và Video 360°

Chọn gọng Titanium. Trên cùng là các nút màu, tiếp theo là bốn ô ảnh chính diện, góc nghiêng 45°, càng ngang, bản vẽ kích thước và phần video. Sản phẩm một mẫu không có bộ chọn màu. Con số trên tab đếm các ô ảnh đã điền của **tất cả** biến thể và thêm một mục nếu có video.

| Muốn thử | Thao tác | Quan sát |
|---|---|---|
| Đủ và thiếu ảnh | Chọn Xám Titan mờ rồi Đen Nhám | Xám có bốn ảnh. Đen chỉ có chính diện. Ô trống có nhãn **Trống**, lời nhắc và không có nút xóa |
| Ảnh riêng từng màu | Ở Đen Nhám, chọn **Dùng ảnh mẫu** cho góc 45°. Chuyển sang Xám rồi quay lại | Ảnh mẫu theo màu, nhãn thành **Đã có ảnh**, số mục tăng. Ảnh Xám không bị thay |
| Thay, xóa và phục hồi | **Tải / Thay ảnh** bằng ảnh trên máy. Thử hủy hộp chọn tệp. Sau đó bấm **Xóa** và **Hoàn tác** | Hủy chọn tệp giữ ảnh cũ. Xóa làm trống đúng ô. Hoàn tác đưa ảnh vừa xóa trở lại |
| Đường dẫn ảnh | Dán `http://example.org/a.jpg`, bấm **Áp dụng**. Thử lại bằng đường dẫn HTTPS tới ảnh có thật | Đường dẫn sai bị từ chối, ảnh trước vẫn còn. Đường dẫn hợp lệ thay ảnh. Để trống rồi áp dụng sẽ xóa ảnh, có thể hoàn tác |
| Video trống hoặc sai | Mở nước rửa hoặc xóa nội dung ô video rồi bấm **Cập nhật Video**. Thử địa chỉ HTTP | Trạng thái trống báo chưa có liên kết và không có nút video ở S2. Địa chỉ sai hiện thông báo, giữ giá trị đã áp dụng trước đó |
| Video ngoài và nhúng | Thử `https://example.org/demo.mp4`, sau đó mở gọng Titanium có YouTube | Liên kết ngoài hiện địa chỉ. YouTube có khung phát. Video dùng chung cho các màu. Lỗi phát trong khung có thể phụ thuộc nguồn nhúng hoặc mạng |

Chỉ gõ URL chưa thay ảnh hoặc video. Cần bấm nút áp dụng tương ứng trước khi chuyển tab. Nếu không tải được tệp ảnh mẫu, thông báo lỗi hiện thay cho xác nhận thành công.

## 9. S1c · Mô tả Website

Bên trên là công cụ soạn thảo, giữa là các khối theo thứ tự, dưới là nội dung sau khi lọc. Phần này chỉ xem mô tả. Nút **Xem trước Website** ở đầu khung mở cả sản phẩm.

| Tình huống | Cách thử và kết quả |
|---|---|
| Cấu trúc và định dạng | Thêm tiêu đề H3, đoạn và danh sách. Nhập `Gọng **nhẹ**, *dễ đeo*, UV^400^`. Xem chữ đậm, nghiêng và chỉ số trên. Trong danh sách, mỗi dòng có chữ tạo một mục, dòng trắng được bỏ qua |
| Lọc nội dung | Nhập `<b>Gọng nhẹ</b>` để thấy chữ giữ lại, thẻ biến mất. **Dán sạch từ Word** thêm một đoạn mẫu đã lọc và hiện thông báo. Nút này dùng ví dụ có sẵn, không đọc bộ nhớ tạm |
| Thông số tự cập nhật | Thêm **Bảng thông số**. Khối không có ô soạn riêng. Đổi trọng lượng ở tab 1 rồi trở lại. Bảng phản ánh thông số trong bản nháp |
| KTV chưa duyệt | Mở mô tả tròng Essilor hoặc thêm **Hộp KTV**. Tab 3 cảnh báo chưa duyệt. Mở S2 để thấy nội dung này bị ẩn |
| Đã đánh dấu nhưng thiếu tên | Đánh dấu duyệt, để trống tên hoặc chỉ nhập khoảng trắng. S2 vẫn ẩn khuyến nghị |
| KTV đã duyệt | Điền tên và số chứng chỉ mẫu, giữ dấu duyệt. Kiểm tra nội dung và người duyệt ở bản xem bên dưới và S2. Bỏ dấu duyệt để khối lại bị ẩn ở S2 |
| Đổi thứ tự và xóa | Bấm **↑** để đổi chỗ với khối phía trên. Khối đầu khóa nút này. Xóa hết khối để thấy “Chưa có nội dung mô tả Website.” |
| Hoàn tác và làm lại | Thêm, di chuyển hoặc xóa khối, sau đó thử hai nút trên thanh soạn thảo. Nút mờ khi không còn bước tương ứng. Thêm thao tác cấu trúc mới sau khi hoàn tác sẽ xóa nhánh làm lại |
| Xem trên điện thoại | Chọn **Xem trước Mobile (390px)**, thử đoạn dài, bảng thông số và danh sách. Chọn **Chuyển sang Desktop** để trở về |

**Hai kiểu hoàn tác.** Lịch sử tab 3 giữ tối đa 25 mốc trước khi thêm, xóa, di chuyển hoặc dán khối. Gõ từng ký tự và đánh dấu duyệt không tạo mốc riêng. Mở lại sản phẩm bắt đầu lịch sử mới. Nút **Hoàn tác** trong thông báo chỉ phục hồi thao tác vừa được thông báo, chẳng hạn xóa ảnh.

## 10. S2 · Xem trước Website

- Mỗi lần mở bắt đầu ở biến thể đầu tiên và ảnh chính diện. Bên trái là ảnh hoặc video cùng các nút chọn góc. Bên phải là thương hiệu, SKU, tên, giá, trạng thái hàng, bộ chọn màu nếu có và mô tả đã lọc.
- Trên gọng Titanium, chọn góc 45° rồi đổi sang Đen Nhám. Góc đang chọn được giữ, xuất hiện lời nhắc thiếu ảnh. Chuyển về chính diện để thấy ảnh. Chọn Vàng Hồng Champagne để thấy giá 1.720.000đ và tồn 4 chiếc ở dữ liệu ban đầu.
- Tạo gọng mới, đặt tồn đầu kỳ của biến thể về 0 rồi mở xem trước. Nhãn đổi thành **Tạm hết màu này**. Với mẫu một giá không chia màu, xem nhãn sẵn hàng. Với tròng đặt hãng, xem số ngày chờ.
- Mở lại khi chưa lưu, kể cả khi đã tắt đăng Website. Mục đích là xem thử bản nháp. Khung này không có điều hướng cửa hàng, đặt lịch hay thử kính. Đóng và kiểm tra tab, dữ liệu và dấu chưa lưu vẫn còn.

## 11. Màn hẹp, bàn phím và lớp phủ

| Cách thử | Điểm cần quan sát |
|---|---|
| Thu cửa sổ từ rộng xuống 960 px | S2 chuyển từ hai cột sang một cột, ảnh nằm trên thông tin. Cuộn được đến cuối mô tả và vẫn đóng được hộp |
| Tạo mới ở 900 px rồi 520 px | Bốn loại sản phẩm xếp hai cột rồi một cột. Với hàng đã tạo chỉ thấy loại đã khóa |
| Thử 820 px và 390 px | Các lưới thông tin và ảnh thu về một cột, hướng dẫn dải độ xếp dọc. Thử cuộn ngang bảng dài, chạm nút ảnh, chọn ô nhỏ và kiểm tra nút lưu có còn với tới được |
| Dùng bàn phím | Tab đến vùng màu trên bản đồ, dùng Enter hoặc phím cách. Khi có hộp xác nhận, tiêu điểm ban đầu ở lựa chọn hủy. Esc đóng từng lớp, không bỏ ngay bản nháp còn thay đổi |

## 12. Kiểm tra trước khi duyệt

- [x] Tìm được cả sản phẩm và biến thể, nhận ra khi bộ lọc làm bảng trống, phân biệt ẩn với chỉ bán tại quầy.
- [x] Tạo mới, sửa lỗi từ tab khác, lưu thành công, mở lại và thử bỏ thay đổi.
- [x] Phân biệt lỗi chồng lấn với cảnh báo khoảng hở. Ghi kho đúng màu và thử xuất quá tồn. Kiểm tra chuyển dải tròng sang kho.
- [x] Đổi màu, thay ảnh, xóa và phục hồi, kiểm tra video trống, sai URL và liên kết hợp lệ.
- [x] Khối chưa duyệt không xuất hiện trong xem trước. Thông số và mô tả phản ánh bản nháp.
- [x] Thử khung hẹp, cuộn và đóng từng lớp mà không mất dữ liệu ngoài ý muốn.

Hai trường cung ứng và phân bên dùng cùng bố cục field. Sửa rồi đóng để kiểm tra xác nhận giữa vùng nhìn. Bản đồ tại đây kiểm tra dải có giá và chỗ trùng, hở. Xem mức sẵn hàng tại 27.

Khai báo một vùng theo bảng nhà cung cấp, thêm vùng nếu biên hoặc giá thay đổi. Dải mới được bỏ trong nháp. Sau khi lưu khóa biên, phân bên và chế độ cung ứng. Vẫn sửa giá, mức tối thiểu hoặc thêm dải mới. Không tự tạo tồn từ biên. Nút mẫu ba dải chỉ để thử.
