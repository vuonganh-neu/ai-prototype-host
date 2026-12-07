# 05-customer-login-otp · v1-phone-otp (bản nháp P05)

Persona `consumer-reader`, domain `02-management-saas`. Mobile-first; trên desktop hiển thị khung điện thoại 400px + bảng DEMO (không thuộc sản phẩm).

## Luồng (3 bước, thay cho nhập mã đơn/mã khách hàng)
1. **SĐT** → hướng dẫn trước (đếm số còn thiếu/thừa, đầu số), chỉ báo lỗi khi bấm Gửi. Chấp nhận `0…`, `+84…`, `84…`; hợp lệ: `0[35789]xxxxxxxx`.
2. **Mã 6 số** → 6 ô, dán nguyên mã, tự kiểm khi đủ số, `autocomplete=one-time-code`. Đếm ngược hiệu lực + đếm ngược gửi lại.
3. **Hồ sơ** → 1 hồ sơ: vào thẳng; nhiều hồ sơ: chọn hồ sơ (đổi lại được); 0 hồ sơ: màn "chưa có Sổ Kính" (chỉ lộ SAU khi xác thực OTP để không cho dò SĐT).
Trạng thái phủ: sai định dạng · đếm ngược gửi lại · sai mã (còn N lần) · hết hạn · khoá do vượt gửi / vượt thử (đếm ngược mở khoá) · chưa có hồ sơ · nhiều hồ sơ · thành công.

## Điểm nhúng cho màn 06
`OtpLogin.mount(el, { service, cfg, onSuccess(result), onEnter(result) })`; thành công cũng phát sự kiện DOM `otp-login:success` / `otp-login:enter-lookup` với `result = {customerId, name, phone, verifiedAt, remember, method:'PHONE_OTP'}`. `OtpService` (requestOtp / verifyOtp) là giả lập; code thật thay bằng API P05A. Bước 06 chỉ cần coi `result` là phiên khách (cách ly JWT theo DEC-015/ADR-004).

## Giả định CHƯA chốt (DEC-030, P03) — cần người xác nhận
- Mã 6 số, hiệu lực 5 phút; gửi lại sau 60s; tối đa 3 lần gửi/15 phút; 5 lần nhập sai/mã rồi khoá 15 phút (mức khoá theo DEC-015).
- Kênh: UI chỉ nói "kênh bạn đã đăng ký" (Zalo OA/email); không có chọn kênh, chưa xử lý "thiếu kênh/gửi lỗi".
- "Nhớ thiết bị 30 ngày" chỉ là giả định để minh hoạ chip checkbox.
- Không còn đường nhập mã khách hàng (accessCode của DEC-015); nếu cần giữ dự phòng thì quyết ở DEC-030.
- OTP chỉ SINH/KIỂM trong mockup; tin nhắn hiển thị là giả lập, không gửi Zalo thật.
- "Tận dụng UI đăng nhập hệ thống": kho mockup chưa có màn đăng nhập nhân viên, nên dùng khung/ token của Website khách (pub-header, paper-bg, Be Vietnam Pro + Newsreader, accent #0F766E).

## Sửa lỗi căn lệch (áp dụng toàn site)
- Mọi control cao đồng nhất `--ctl-h:52px`; input/select: `height:100%` trong `.ctl{display:flex;align-items:center}`, `line-height:normal`, không padding dọc.
- Chip checkbox: `.chip{display:inline-flex;align-items:center;gap:10px;min-height:44px}`; checkbox tự vẽ `appearance:none; 20×20; margin:0; display:grid; place-content:center`; chữ `line-height:1.3`. Nguyên nhân lỗi cũ: checkbox mặc định có margin + baseline-aligned.
- Nhãn `.field>label{line-height:1.3; margin-bottom:6px}` để nhãn/ô nhập cùng nhịp dọc.
- Font 16px+ trong input để iOS không tự zoom; vùng chạm ≥44px.

## Khả năng truy cập
`aria-live` cho gợi ý/lỗi, nhãn từng ô mã, focus ring rõ, `prefers-reduced-motion` tắt rung.
