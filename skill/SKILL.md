---
name: mockup-studio
description: >-
  Hệ thống thiết kế UI/UX Mockup & Prototype chuyên nghiệp theo Ma trận Lĩnh vực (Domain) ×
  Đối tượng sử dụng (Persona), lưu trữ lịch sử phiên bản bất biến tại kho mockup,
  xuất bản tự động lên GitHub Pages để review đa thiết bị, và chỉ chép bản chốt sạch sẽ về thư mục dự án.
---

# Mockup Studio — Quy trình Thiết kế & Quản lý Prototype Tập trung

Hệ thống này là kho mockup dùng chung (đường dẫn ổn định `~/.config/mockup/root`) và đóng vai trò là **Engine thiết kế giao diện chuẩn mực** cho mọi dự án cá nhân.

---

## 1. Nguyên tắc Vận hành Cốt lõi

1. **Làm việc tại Workspace Dự án, Nháp tại Kho Mockup**:
   - Bạn đọc tài liệu đặc tả (`docs/`) trực tiếp tại workspace dự án đang mở (ví dụ: `my-project`).
   - Nếu dự án chưa có file `docs/02-mockups/DESIGN-CONTEXT.md` (hoặc chưa có khối "Thiết kế UI/UX (Mockup)" trong `AGENTS.md`/`CLAUDE.md`), hãy khởi tạo bằng lệnh dưới. Lệnh idempotent: tạo DESIGN-CONTEXT nếu thiếu, chèn/cập nhật khối mockup cho mọi agent, tạo symlink `~/.config/mockup/root`. Domain + persona tự suy từ đặc tả dự án; chỉ hỏi người dùng khi không suy được:
     ```bash
     ~/.config/mockup/root/bin/proto init-project "<đường-dẫn-dự-án>" --domain "<mã-domain>"
     ```
   - **KHÔNG** tạo các bản nháp `v1`, `v2` trực tiếp trong thư mục dự án. Mọi bản nháp phải được tạo trong `<kho-mockup>/prototypes/<project-slug>/<feature-slug>/<version-slug>/`.
2. **Bất biến & Không ghi đè (Immutable Versions)**:
   - Một version **bất biến từ lúc người thật nhìn thấy nó** (`proto seal` — cổng của người). Từ đó mọi chỉnh sửa, kể cả theo phản hồi của người dùng, luôn tạo một phiên bản mới (`v1-minimal`, `v2-dense`, `v3-refined`...) để giữ nguyên các bản cũ phục vụ so sánh trực tiếp trên trình duyệt.
   - **Ngoại lệ duy nhất — hiệu chỉnh trước khi khóa**: khi version còn là *nháp* (chưa gửi người) và đang đi qua review máy (Tầng 1/2), được sửa **tại chỗ** theo finding bằng `proto revise` (rev2, rev3; rev4 chỉ khi người xác nhận). Điều kiện, giới hạn và quy trình đầy đủ: [REVIEW.md §9](REVIEW.md). Ngoài ngoại lệ này, **không bao giờ** sửa đè một version.
3. **Chỉ Bản Chốt mới đưa về Dự án (Clean Handoff)**:
   - Chỉ khi người dùng xác nhận duyệt một phiên bản, mới chạy lệnh `proto promote` để chép bản đó về `<project>/docs/02-mockups/<feature-slug>/`.

4. **Giữ nguyên phần đã chốt ngoài phạm vi phase (Shell Continuity)**:
   - Khung điều hướng (tên menu, icon, thứ tự, layout sidebar/topbar/footer) lấy **y nguyên từ bản chốt/phiên bản gần nhất**; phase chỉ design phần *nội dung bên trong*. Được phép **thu gọn** danh sách menu cho gọn, **không** đổi tên/icon/vị trí nếu người dùng không yêu cầu.
   - Lý do: người duyệt tập trung vào nội dung nên dễ chấp thuận luôn thay đổi nhỏ ở khung; khi triển khai thật, thay đổi đó sẽ bị áp dụng dù không ai chủ ý. Tầng 1 sẽ kiểm điều này.
---

## Kiến trúc bắt buộc khi thiết kế màn hình

**Chọn khung trước khi vẽ.** Đọc `docs/02-mockups/architecture.md`, `00-layout/README.md` nếu có và mở một màn đã duyệt cùng nhóm người dùng. Xác định khung nhân viên, website công khai hoặc đăng nhập, các thành phần cần gắn, đường dẫn và hành vi ở khung hẹp. Dự án mới dùng cách tổ chức dưới đây với nhận diện riêng. Dự án cũ cần kiểm tra cách mở, cấu trúc và khác biệt trước khi áp dụng cho phiên bản mới. Giữ nguyên các bản lịch sử.

```text
prototypes/<project>/
  00-layout/<layout-version>/
    tokens.css  shell.css  base.css  mockup.js
    components/  menu/  header/  footer/  portal-menu/  proto-bar/
  <mã>-<tên-màn>/
    meta.json
    <version>/
      index.html  styles.css  app.js  ui-behavior.md
      data.js  images/                 # khi có dữ liệu và media mẫu
      product-list/  editor/  preview/ # ví dụ màn nhiều vùng
```

### Khung chung của từng dự án

- Dùng chung token, bố cục trang, điều hướng, kiểu nút, form, bảng, modal, drawer và thông báo. Chỉ thêm thành phần thực sự cần. Ở optic-shop, lấy CSS đã hợp nhất theo frontend đã duyệt làm mốc. Các vòng sau kế thừa bản thiết kế hiện hành, bổ sung phần mới rồi cập nhật frontend sau khi chốt. Tránh giữ hai bộ CSS song song.
- Gắn các phần qua `data-part` và chọn biến thể qua `data-surface` hoặc `data-variant` theo kit. Dùng `mockup.js` chung để nạp các phần. Đặt chọn ca mẫu, mô phỏng lỗi và Reset trong `proto-bar`, tách khỏi điều khiển ứng dụng. Nạp CSS theo thứ tự của kit, từ token, khung, phần dùng chung đến thanh demo và CSS riêng của màn cuối cùng. Chỉ viết CSS cho khác biệt có chủ đích.
- Khóa đường dẫn khung theo phiên bản. Khi thay đổi khung, tạo phiên bản khung mới và kiểm tra các màn chịu ảnh hưởng. Trong Hub dùng `../../00-layout/<layout-version>/` và `../../<feature>/<version>/index.html`. Tại dự án dùng `../00-layout/` và `../<feature>/index.html`. Kiểm tra đường dẫn cả trong phần HTML nạp động, JS, CSS và Markdown.

### Chia màn hình và thành phần

- Giữ mã thư mục ổn định cho từng màn có điểm vào và mục tiêu thao tác riêng. Mỗi màn thử được độc lập bằng dữ liệu cục bộ. Tab, bước, hộp thoại hoặc vùng xem trước cùng thao tác trên một bản nháp thuộc cùng màn. Màn đơn giản dùng một bộ HTML, CSS và JS.
- Với màn lớn, giữ một `index.html` và tách từng vùng thành thư mục con có HTML, CSS, JS tương ứng. Màn 01 dùng `product-list/`, `editor/specs/`, `editor/media/`, `editor/web-description/` và `preview/`. Khai báo điểm gắn bằng `data-section`, nạp qua HTTP. Trạng thái bản nháp, chuyển tab, lưu và hủy nằm ở cấp editor. Chỉ sửa module của vùng bị tác động cùng những nơi đọc kết quả của nó.
- Các vùng liên quan giữa hai màn phải khớp về thứ tự, bố cục, nhãn, định dạng và trạng thái hiển thị. Ví dụ khi thay đổi ảnh biến thể ở 01, đối chiếu phần xem trước với chi tiết sản phẩm 21. Dùng chung thành phần hiển thị khi phù hợp. Cho phép từng màn tự kích hoạt ca trống, lỗi, thành công bằng dữ liệu riêng.
- HTML chứa cấu trúc và `<template>` cho phần lặp, điều kiện, SVG và nội dung có định dạng. JS nhận sự kiện, cập nhật trạng thái, gọi `Mockup.clone()` và `Mockup.bind()` hoặc `textContent`. Không dựng HTML bằng chuỗi trong JS. Giữ `data-testid` đã có. Đặt dữ liệu mẫu trong `data.js`, media ở `images/` của từng màn, có thể trùng nhau. Chỉ chia sẻ tài nguyên toàn dự án như logo, favicon, nền chung.

### Theo dõi hành vi qua phiên bản

Dùng [màn 01 nhiều tab](../prototypes/optic-shop/01-catalog-media-editor/v5-shared-layout/ui-behavior.md) và [màn 07 ngắn](../prototypes/optic-shop/07-staff-login/v1-shared-layout/ui-behavior.md) làm mẫu. Giữ mã trạng thái còn đúng. Khi đổi thao tác xóa ảnh ở S1b, kiểm tra cả S2 và đường mở nhanh nếu xóa ảnh cuối làm đổi phần xem trước. So sánh hai tệp đầy đủ, ghi lý do trong ghi chú phiên bản. Phân biệt danh sách cần thử với kết quả đã kiểm tra. Trước khi khóa, mở qua HTTP, thử các nhánh bị ảnh hưởng và kiểm tra đường dẫn tới thư mục con, hình ảnh và khung. Milestone dẫn tới tài liệu đã chốt, bổ sung ràng buộc tích hợp và khác biệt đã duyệt.

## 2. Quy trình 5 Bước Khi Thiết kế Mockup Mới

### Bước 1: Đọc Ngữ cảnh Dự án & Phân loại Ma trận (Domain × Persona)
0. **Nếu màn hình đã có version trước**: đọc brief `briefs/<project>/<feature>/<version-trước>.md` (kết quả review AI + phản hồi người dùng + ý tưởng) — là đầu vào bắt buộc; mục đã **Adopt** phải được làm, mục “Giữ nguyên” không được phá.
1. Đọc tài liệu đặc tả của dự án và file `<project>/docs/02-mockups/DESIGN-CONTEXT.md`.
2. Xác định rõ màn hình đang thiết kế thuộc **Lĩnh vực (Domain)** nào và phục vụ **Đối tượng sử dụng (Persona)** nào (Lưu ý: Cùng 1 dự án nhưng màn hình cho Người đọc và màn hình cho Quản trị viên phải dùng 2 Persona khác nhau!):
   - **Luật bắt buộc chung**: Đọc [core-anti-ai-slop.md](../knowledge/core-anti-ai-slop.md)
   - **Chiều Đối tượng sử dụng (Personas)**:
     - Độc giả / Học viên / Khách truy cập: [consumer-reader.md](../knowledge/personas/consumer-reader.md)
     - Quản trị / Người đăng bài / Nhân viên vận hành: [operator-admin.md](../knowledge/personas/operator-admin.md)
     - Người sáng tạo / Thiết kế trên Studio/Canvas: [creator-builder.md](../knowledge/personas/creator-builder.md)
     - Cấp quản lý / Phê duyệt / Xem báo cáo: [executive-manager.md](../knowledge/personas/executive-manager.md)
   - **Chiều Lĩnh vực (Domains)**:
     - Giáo dục (EdTech / LMS): [01-education.md](../knowledge/domains/01-education.md)
     - Ứng dụng Quản lý / SaaS / Tài chính: [02-management-saas.md](../knowledge/domains/02-management-saas.md)
     - Trang giới thiệu / Blog / Chia sẻ / Tin tức: [03-editorial-showcase.md](../knowledge/domains/03-editorial-showcase.md)
     - Trình quản lý thiết kế / Studio (Editor): [04-creative-editor.md](../knowledge/domains/04-creative-editor.md)

### Bước 2: Tham khảo Thực tế (Mobbin / Real-world Reference)
- Nếu có công cụ Mobbin MCP, hãy đọc skill `search` của Mobbin và tìm kiếm 2–3 màn hình thực tế theo từ khoá gợi ý trong file Domain/Persona trước khi lên bố cục.

### Bước 3: Khởi tạo Phiên bản trong Kho Mockup
- Chạy CLI `proto new` để tạo khung phiên bản mới (không bao giờ ghi đè phiên bản cũ):
  ```bash
  ~/.config/mockup/root/bin/proto new \
    "<project-slug>" "<feature-slug>" "<version-slug>" \
    --title "<Tên màn hình>" \
    --domain "<domain-id>" \
    --persona "<persona-id>" \
    --notes "<Tóm tắt hướng tiếp cận của phiên bản này>" \
    --business-review auto \
    --phase "<Pxx>"            # phase mà UI này là đầu vào thiết kế (khớp docs/03-phases của dự án)
    # --stage mvp              # chỉ cho prototype tổng thể giai đoạn MVP
  ```
- Chọn `--business-review off` cho màn hình chung như đăng nhập, tạo tài khoản hoặc nội dung khi brief không có quy tắc nghiệp vụ chuyên ngành. Chọn `required` khi màn hình cần Tầng 2. `auto` dựa vào gói nghiệp vụ của dự án. CLI thêm một mục vào `versions` trong `meta.json` của màn hình khi mở phiên bản và cập nhật trạng thái trong cùng mục.
- **Màn hình là đơn vị sống lâu, phase là thời điểm**: phase sau tinh chỉnh màn hình cũ → tạo phiên bản mới của **cùng** `<feature-slug>` với `--phase` mới, không tạo màn hình mới. Bản nền MVP (nhiều màn hình trong 1 prototype) dùng `--stage mvp`; phase chi tiết design theo từng màn hình.
- Phiên bản cũ chưa gắn phase: `proto set-phase <project> <feature> <version…> --phase <Pxx>`.
- Ở vòng đầu tiên của một tính năng quan trọng, khuyến khích tạo 2 phương án có cá tính rõ rệt (ví dụ `v1-floating` và `v2-docked`) hoặc tách theo đối tượng sử dụng (`01-reader-home/v1` và `02-publisher-cms/v1`).

### Bước 4: Xây dựng Giao diện HTML/CSS/JS Tương tác Cao & Publish
- Viết code vào `<kho-mockup>/prototypes/<project>/<feature>/<version>/index.html` (cùng `styles.css`, `app.js` với **đường dẫn tương đối `./`**).
- **Đầu ra theo từng phiên bản** gồm giao diện và một `ui-behavior.md` đầy đủ cho cả màn hình. `proto new` tạo từ [mẫu](../templates/ui-behavior.template.md) hoặc kế thừa tài liệu của phiên bản liền trước. Khi dùng phương án nền khác, lấy tài liệu từ đúng phương án đó. Giữ phần còn đúng, sửa các mục bị ảnh hưởng ngay trong vòng thiết kế, kể cả khi hiệu chỉnh rev. Đọc riêng từng bản phải hiểu được toàn bộ màn hình.
- Viết theo góc nhìn người thử. Ghi cách vào nhanh, dữ liệu mẫu, thao tác, kết quả quan sát được, cách trở về và đặt lại. Bao quát lỗi nhập liệu, trống, thành công, quyền, màn hẹp, bàn phím và giới hạn mô phỏng khi có. Thử được từng ca tại chỗ, không yêu cầu biết frontend hoặc dữ liệu liên màn. Trước review đối chiếu với giao diện, bỏ hướng dẫn mẫu. Không tạo `SPEC-NOTES.draft.md`. Đưa lý do chọn vào ghi chú phiên bản và giữ quyết định nghiệp vụ riêng trong dự án.
- Áp dụng mục **Kiến trúc bắt buộc khi thiết kế màn hình** ở trên trước khi tạo hoặc tách vùng giao diện.
- Sau khi hoàn thiện, xuất bản lên GitHub Pages bằng 1 lệnh:
  ```bash
  ~/.config/mockup/root/bin/proto publish -m "feat(<project>): add <feature> <version>"
  ```
- Gửi cho người dùng:
  0. **Link Hub theo phase** `<hub>/?project=<project>&phase=<Pxx>` (người review chỉ thấy màn hình của phase đang design) — `proto status --project <project> --phase <Pxx>` in sẵn link. Tổng quan cả dự án: `<hub>/?project=<project>`.
  1. **Link Xem & So sánh các phiên bản (Comparison Viewer URL)**
  2. **Link Trực tiếp (Raw URL)**
  3. Điểm khác biệt chính giữa các phương án để người dùng đánh giá nhanh.

### Bước 4b: Review độc lập — TRƯỚC khi người dùng thật xem
Reviewer là **phiên khác** (không phải phiên vừa vẽ), nên đừng tự review ở đây.
1. Chạy `~/.config/mockup/root/bin/proto review-prep <project> <feature> <version>` → lint tĩnh + `packet.md` + prompt để dán vào phiên reviewer mới. Packet lấy yêu cầu Tầng 2 từ mục của phiên bản trong `meta.json` và gói nghiệp vụ dự án.
2. Còn BLOCKER/MAJOR → **hiệu chỉnh tại chỗ** (version chưa khóa): `proto revise <project> <feature> <version> --fixes <ID,…>` → sửa đúng các finding đó → review lại ở phiên reviewer mới (r2, r3…). Chỉ sửa theo finding; đụng shell/bố cục/luồng/cấu trúc dữ liệu → version mới. Tối đa rev3 tự động, rev4 khi người xác nhận. **Giai đoạn thủ công: mỗi bước do người ra lệnh, không tự nối sang bước kế** (REVIEW.md §9.6). Vai Fixer có skill riêng `mockup-fix`; Designer/Reviewer/Fixer là *vai*, agent nào (Antigravity, Cursor, Claude…) cũng đảm nhận được và đổi cho nhau theo REVIEW.md §9.7. Xem bước kế: `proto next <project> <feature> <version>`.
3. Sạch BLOCKER/MAJOR (hoặc người cho qua có chủ đích) → người chạy `proto seal <project> <feature> <version> --by <tên> [--accept|--assume ID --reason "…"]` → mới gửi link Hub cho người trong dự án / chuyên gia.
4. Sau phản hồi: `proto brief <project> <feature> <version> [--human "…"]` → brief cho version kế tiếp (Bước 1, mục 0); version đã khóa muốn đổi thì tạo `proto new`.
- Kết quả review ở `.ops/` (không commit); tri thức chuyên ngành thuộc repo dự án; brief ở `briefs/`. Cần tra cứu quy trình chi tiết mới đọc `REVIEW.md`.

### Bước 5: Chốt Phương án (Promote) & Tích luỹ Tri thức (Learn)
1. **Khi người dùng đã xem phiên bản hiện tại và xác nhận chốt**, chạy `proto seal <project> <feature> <version> --by "<người duyệt>" --human-review "<kết luận công khai>"` để ghi xác nhận. Sau đó chạy `promote` bình thường, kể cả khi chưa có kết quả Tầng 1/2. Với luồng review máy, dùng `seal` ở Bước 4b trước khi promote.
   ```bash
   ~/.config/mockup/root/bin/proto promote \
     "<project-slug>" "<feature-slug>" "<version-slug>" \
     --to "<đường-dẫn-tuyệt-đối-tới-dự-án>" \
     --notes "<Ghi chú lý do chọn và lưu ý khi code thật>"
   ```
   **Khi dự án đã có giao diện đã duyệt** và người dùng chỉ yêu cầu cập nhật phiên bản, dùng `proto promote <project> <feature> <version> --metadata-only --to <worktree>`. Lệnh đối chiếu bản khóa với tệp hiện có, cập nhật thông tin chốt và liên kết Hub, giữ nội dung SPEC đã biên tập. Nếu chưa có SPEC, chỉ tạo phần thông tin phiên bản. Nếu phát hiện khác biệt, dừng để đối chiếu. Không tự chuyển sang chế độ sao chép toàn bộ.

   **Khi bàn giao đầy đủ**, đối chiếu ghi chú đã biên tập ở dự án và khung dùng chung. Lệnh thay thư mục đích và sinh lại `SPEC-NOTES.md`. Giữ lại các quyết định còn giá trị, không đưa tài liệu nội bộ lên Hub. Tài liệu hành vi đi theo đúng phiên bản đã khóa, không viết lại khi chốt. Draft lịch sử chỉ ở kho mockup.
   Lệnh này sẽ đánh dấu `approved` trên Hub và chép bản sạch sẽ vào `<project>/docs/02-mockups/<feature-slug>/`.
   Nếu dự án khai báo `docs/02-mockups/handoff.json` ánh xạ mã phase sang tên branch Git, `--to` phải là worktree của branch đó. Ví dụ `{"P05": "phase/demo-p05-mockups"}`. `proto status --project <project> --phase <Pxx>` đối chiếu bản đã duyệt với tệp bàn giao. `proto next` báo đích sai hoặc bước bàn giao còn thiếu và in lệnh với `--to` đúng. Với dự án nằm ngoài thư mục cha của kho mockup, truyền đường dẫn checkout qua `--project-path` khi gọi `status` hoặc `next`.
2. **Khi rút ra bài học UI/UX mới từ phản hồi của người dùng** — chọn **đúng MỘT phạm vi** (chỉ bài học UI/UX *tổng quát*; kiến thức nghiệp vụ chuyên ngành → `BUSINESS-REVIEW.md` của dự án, không vào kho này):
   | Bài học đúng cho… | Phạm vi | Lệnh |
   | :--- | :--- | :--- |
   | Chỉ dự án này (màu, font, bo góc, luồng nghiệp vụ riêng, tên vai trò riêng) | `project` (**mặc định**) | `proto learn --project <slug> --rule "..."` |
   | Mọi sản phẩm cùng loại (vd mọi app quản lý) | `domain` | `proto learn --scope domain --domain <id> --source <dự-án>[/feature@ver] --rule "..."` |
   | Một kiểu người dùng, bất kể loại sản phẩm | `persona` | `proto learn --scope persona --persona <id> --source ... --rule "..."` |
   | Mọi mockup (quy chuẩn kỹ thuật / review) | `core` | `proto learn --scope core --source ... --rule "..."` |

   Quy tắc bắt buộc:
   - **Phân vân → chọn `project`.** Không đưa tên dự án, mã màu, font hay tên vai trò riêng vào domain/persona/core.
   - Viết quy tắc ở dạng **tổng quát hoá** khi ghi lên tầng chung (bỏ ví dụ riêng của dự án).
   - Tầng chung chỉ thành ✅ khi có **≥ 2 dự án** trong nguồn; ít hơn là ⏳ ứng viên. Khi dự án khác xác nhận: `proto confirm-rule <ID> --source <dự-án>`.
   - Bài học mới mâu thuẫn quy tắc cũ → dùng `--supersedes <ID-cũ>` thay vì để hai quy tắc đá nhau.
   - Chạy `proto lint-knowledge` sau khi ghi; lint phải sạch lỗi.
3. **Thứ tự ưu tiên khi đọc tri thức**: DESIGN-CONTEXT dự án > persona > domain > core (xem mục 4 của `core-anti-ai-slop.md`). Bỏ qua quy tắc ⛔; ⏳ áp dụng mềm.

### Bước 6 (TÙY CHỌN, không thuộc cổng): Guide demo cho người dùng cuối
Khi cần đào tạo/nghiệm thu với người dùng thật, hoặc chuyên gia cần xem luồng chạy: dựng bản hướng dẫn thao tác (▶ tự chạy, Tiếp/Lùi, thuyết minh, chế độ đơn giản) **bên ngoài thư mục version** — không sửa version đã khóa, không ép code/test theo guide. Chỉ làm khi người yêu cầu; quy trình ở [guide-demo/SKILL.md](guide-demo/SKILL.md).
