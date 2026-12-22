# AI Prototype Preview Hub (`mockup`)

Mỗi phiên bản mới có [ui-behavior.md](templates/ui-behavior.template.md) mô tả cách thử toàn màn hình. `proto new` kế thừa bản liền trước. Cập nhật phần thay đổi khi thiết kế và đối chiếu trước khi khóa. `proto promote` bàn giao tài liệu này cùng giao diện, sinh `SPEC-NOTES.md` và loại draft lịch sử. Khi màn đã có sẵn tại dự án, dùng `proto promote <project> <feature> <version> --metadata-only --to <worktree>` để giữ giao diện và phần ghi chú đã biên tập. Xem [quy trình](skill/SKILL.md).

Kho lưu trữ tập trung, quản lý lịch sử phiên bản bất biến (`v1`, `v2`, `v3`...) và xuất bản tự động lên **GitHub Pages** cho mọi dự án cá nhân, kết hợp **Ma trận Tri thức Thiết kế (Domain × Persona)**.

---

## 1. Cấu trúc Thư mục

```text
mockup/
├── index.html                      # Trang chủ Gallery (lọc theo dự án, domain, persona)
├── viewer.html                     # Khung Review & So sánh phiên bản (A|B split, responsive)
├── prototypes.json                 # Manifest tự động sinh bởi ./bin/proto build
├── bin/
│   └── proto                       # CLI quản lý: new, build, publish, promote, init-project, learn, guide
├── skill/
│   ├── SKILL.md                    # Tài liệu quy trình chính (được trỏ tới từ Global Skill)
│   ├── REVIEW.md                   # Quy trình review độc lập 3 tầng
│   ├── ui-ux-review/SKILL.md       # Tầng 1: review UI/UX theo quy tắc chung (chạy mọi version)
│   ├── business-review/SKILL.md    # Tầng 2: review nghiệp vụ/chuẩn ngành (tra cứu internet)
│   └── guide-demo/SKILL.md         # (Tùy chọn) guide demo cho người dùng cuối — lớp ngoài version
├── knowledge/                      # Ma trận Tri thức Thiết kế tích luỹ theo thời gian
│   ├── README.md
│   ├── core-anti-ai-slop.md        # Bộ luật chống thiết kế rập khuôn của AI
│   ├── personas/                   # 4 nhóm đối tượng người dùng cốt lõi
│   │   ├── consumer-reader.md
│   │   ├── operator-admin.md
│   │   ├── creator-builder.md
│   │   └── executive-manager.md
│   └── domains/                    # 4 lĩnh vực ưu tiên hiện tại
│       ├── 01-education.md
│       ├── 02-management-saas.md
│       ├── 03-editorial-showcase.md
│       └── 04-creative-editor.md
├── templates/                      # Template sinh tự động
│   ├── DESIGN-CONTEXT.template.md · SPEC-NOTES.template.md
│   ├── BUSINESS-REVIEW.template.md # gói nghiệp vụ — chép vào REPO DỰ ÁN
│   └── REVIEW-CORE.template.md · REVIEW-BUSINESS.template.md · NEXT-BRIEF.template.md
├── briefs/<project>/<feature>/<version>.md   # brief cho version kế tiếp (commit, đã lược dữ liệu nhạy cảm)
├── .ops/reviews/<project>/<feature>/<version>/  # kết quả review — KHÔNG commit (.gitignore)
└── prototypes/                     # Nơi chứa toàn bộ các phiên bản prototype theo dự án
    └── <project-slug>/
        └── <feature-slug>/
            ├── meta.json
            ├── v1-floating/
            └── v2-docked/
```

---

## Dự án đã dùng kho mockup
> Kho này **không sở hữu kiến thức chuyên ngành**: chỉ ghi dự án thuộc lĩnh vực gì và từng tham khảo dự án nào. Kiến thức nghiệp vụ nằm ở repo của từng dự án (`docs/02-mockups/BUSINESS-REVIEW.md`).
> Ghi bằng `proto init-project <path> --field "<lĩnh vực>" --ref <dự-án-trước>`.

<!-- projects:begin -->
| Dự án | Lĩnh vực | Tham khảo từ dự án trước |
| :--- | :--- | :--- |
| `optic-shop` | bán lẻ & dịch vụ nhãn khoa (đo khúc xạ, lab lắp kính, bảo hành) | — |
<!-- projects:end -->

## Hub: hai góc nhìn
- **Tổng quan dự án** `?project=<slug>`: bảng mọi màn hình — bản chốt hiện hành, bản mới nhất, phase, trạng thái (chờ review / đã chốt).
- **Cục bộ theo phase** `?project=<slug>&phase=<Pxx>`: chỉ màn hình thiết kế cho phase đó; bản chốt hiện hành hiện mờ để đối chiếu. Viewer giữ bộ lọc phase, mặc định so sánh với bản chốt.

## Tích hợp agent
| Agent | Cách thấy mockup |
| :--- | :--- |
| Claude Code | Plugin `dev-playbook`: skill `dev-playbook:design` + hook đầu phiên in trạng thái design (`proto status --brief`) |
| Cursor | Khối mockup trong `AGENTS.md` + rule `ui-from-mockup.mdc` (adapter cursor của dev-playbook) — chỉ thực thi theo bản chốt |
| Antigravity | `proto install-skill` (THIN-SKILL) + khối mockup trong `AGENTS.md` |

## Guide demo (tùy chọn)
Hướng dẫn thao tác có ▶ tự chạy, Tiếp/Lùi, thuyết minh, chế độ đơn giản cho người dùng cuối — lớp *ngoài* thư mục version (`prototypes/<p>/<f>/guide/<v>/`, khung ở `templates/guide-kit/`), không đổi version đã khóa, không thuộc cổng review/seal/promote. Quy trình: `skill/guide-demo/SKILL.md`.
```bash
./bin/proto guide init <project> <feature> <version>    # dựng khung + đóng dấu "dựng trên version nào"
./bin/proto guide check <project> <feature> <version>   # soát lỗi thời (chỉ báo, không chặn)
./bin/proto guide stamp <project> <feature> <version>   # đóng dấu lại sau khi đã chạy thử
```
`proto promote` tự chép guide (nếu có) sang `<project>/docs/02-mockups/<feature>/guide/`.

## Review độc lập 3 tầng (xem [skill/REVIEW.md](skill/REVIEW.md))
```bash
./bin/proto review-prep optic-shop 02-clinical-exam-rx v1-clinical-refraction   # Tầng 0: lint + packet + prompt
# → mở phiên MỚI chạy các bộ review được liệt kê trong packet; báo cáo ở .ops/
./bin/proto review-status --project optic-shop                                    # xem tiến độ T0–T3
./bin/proto brief optic-shop 02-clinical-exam-rx v1-clinical-refraction --human "Nút lưu khó thấy"   # → briefs/…
./bin/proto promote …                                                            # chép bản chốt về repo dự án
```

Mỗi màn hình dùng một `meta.json`. File đã có dự án, mã màn hình (feature slug), tên và danh sách phiên bản. Khi mở phiên bản mới, `proto new` thêm một mục vào `versions`. Cấu hình Tầng 2, trạng thái khóa và xác nhận chốt được ghi vào mục của phiên bản tương ứng. `approved_version` trỏ đến bản chốt hiện hành.

- `--business-review auto` (mặc định) yêu cầu Tầng 2 nếu dự án có `BUSINESS-REVIEW.md`. Bản cũ chưa có cấu hình riêng cũng dùng quy tắc này.
- `--business-review off` miễn Tầng 2 cho màn hình chung như đăng nhập hoặc nội dung. Luồng review máy vẫn yêu cầu Tầng 1.
- `--business-review required` luôn yêu cầu Tầng 2 trong luồng review máy.

Khi người duyệt đã xem phiên bản hiện tại và xác nhận chốt, ghi kết luận bằng `proto seal` rồi chạy `promote` bình thường. Xác nhận này đủ để chốt dù thiếu báo cáo Tầng 1/2. Kết luận trong metadata có thể xuất hiện trên Pages, nên chỉ ghi tóm tắt công khai.

```bash
./bin/proto new optic-shop 05-login v2-otp --title "Đăng nhập" --business-review off
./bin/proto seal optic-shop 05-login v2-otp --by "PO" --human-review "Đã duyệt luồng OTP và xác nhận chốt"
./bin/proto promote optic-shop 05-login v2-otp --to /path/to/optic-shop
```

## 2. Các Lệnh CLI Thường Dùng (`./bin/proto`)

1. **Khởi tạo / nối dự án với kho mockup** (idempotent — tạo DESIGN-CONTEXT nếu thiếu, chèn khối "Thiết kế UI/UX" vào `AGENTS.md` + `CLAUDE.md`, symlink `~/.config/mockup/root`):
   ```bash
   ./bin/proto init-project <đường-dẫn-dự-án> --domain 04-creative-editor
   ```
2. **Tạo một phiên bản prototype mới (chặn ghi đè bản cũ)**:
   ```bash
   ./bin/proto new editor-platform 01-canvas-toolbar v1-floating \
     --title "Thanh công cụ Canvas & Inspector" \
     --domain 04-creative-editor \
     --persona creator-builder \
     --notes "Phương án 1: Thanh công cụ nổi ở cạnh dưới + Inspector gọn 260px"
   ```
   - Thêm `--phase P03` (phase mà UI này là đầu vào), `--stage mvp` cho prototype tổng thể giai đoạn MVP.
   - Gắn bù phase cho bản cũ: `./bin/proto set-phase <project> <feature> <version…> --phase P03`.
   - Trạng thái design: `./bin/proto status --project editor-platform [--phase P05] [--brief]`.
3. **Đẩy lên GitHub Pages để xem trên Mac / iPhone / iPad**:
   ```bash
   ./bin/proto publish -m "feat(editor-platform): add 01-canvas-toolbar v1 & v2"
   ```
3b. **Hiệu chỉnh tại chỗ & khóa version** (chỉ cho version CHƯA tới tay người; quy tắc đầy đủ: `skill/REVIEW.md` §9):
   ```bash
   # Sau review rN, người quyết định "chạy fix": chụp snapshot revN, nâng lên revN+1, ghi nhật ký (KHÔNG tự sửa, KHÔNG tự review)
   ./bin/proto revise optic-shop 02-clinical-exam-rx v2-clinical-rx-sheet --fixes B-01,B-02 --scope both
   # (rev4 chỉ khi người xác nhận:  --confirm-extra "lý do")

   # Review lại → phiên reviewer MỚI, chỉ khi người ra lệnh
   ./bin/proto review-prep optic-shop 02-clinical-exam-rx v2-clinical-rx-sheet --project-path <worktree>

   # Cổng của người: khóa version trước khi gửi link. BLOCKER/MAJOR còn mở chỉ qua khi người nêu ID + lý do
   ./bin/proto seal optic-shop 02-clinical-exam-rx v2-clinical-rx-sheet --by <tên> --project-path <worktree> \
     [--accept B-03 | --assume B-04 --reason "…"]
   # Xem đang ở đâu + bước kế (vai + lệnh) để giao cho agent nào tùy ý; fixer khai kết quả sau khi sửa
   ./bin/proto next optic-shop 02-clinical-exam-rx v2-clinical-rx-sheet --project-path <worktree>
   ./bin/proto fixed optic-shop 02-clinical-exam-rx v2-clinical-rx-sheet --done B-01,B-02 --agent antigravity
   ```
   Agent đổi vai cho nhau được (vd Antigravity sửa → Claude review): `--agent <tên>` ở `revise`/`fixed`/`review-prep` để máy cảnh báo khi trùng. Cài skill mỏng cho Claude + Antigravity: `./bin/proto install-skill --claude`; Cursor/Codex đọc khối `mockup` trong `AGENTS.md` (`proto init-project`).
   Hub hiện nhãn: `Chưa review` · `Nháp revN · T1 rN … · T2 rN …` · `🔒 Đã khóa`.
4. **Chốt phiên bản ưng ý và chép sạch sẽ về thư mục dự án**:
   ```bash
   ./bin/proto promote editor-platform 01-canvas-toolbar v2-docked \
     --to <đường-dẫn-dự-án> \
     --notes "Chốt bản v2 vì tối ưu diện tích dọc trên màn hình MacBook 14 inch"
   ```
5. **Tích luỹ bài học UI/UX mới** — mỗi bài học ghi vào **đúng MỘT nơi**, mặc định là dự án:
   ```bash
   # Quy tắc riêng dự án (mặc định) → <project>/docs/02-mockups/DESIGN-CONTEXT.md
   ./bin/proto learn --project optic-shop --rule "Thẻ KPI có thanh nhấn viền trái"

   # Quy tắc chung cho loại sản phẩm → knowledge/domains/*.md
   # (1 dự án trong --source → ⏳ ứng viên; ≥ 2 dự án → ✅ áp dụng)
   ./bin/proto learn --scope domain --domain 04-creative-editor \
     --source editor-platform/01-universal-studio@v7 \
     --rule "Nhãn toạ độ X/Y/W/H đặt bên trong ô input thay vì phía trên"

   # Dự án thứ 2 xác nhận ứng viên → ✅
   ./bin/proto confirm-rule D04-003 --source video-studio-mvp

   # Bài học mới thay thế quy tắc cũ
   ./bin/proto learn --scope core --source a --source b --supersedes CORE-002 --rule "..."

   # Kiểm tra trùng lặp, ID, định dạng cũ, quy tắc nhắc tên dự án nằm sai chỗ
   ./bin/proto lint-knowledge
   ```
