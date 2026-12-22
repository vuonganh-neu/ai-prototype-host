import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]


class ReviewFlowTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / "mockup"
        self.project = Path(temp.name) / "demo"
        self.mockups = self.project / "docs" / "02-mockups"
        self.mockups.mkdir(parents=True)
        self.pack = self.mockups / "BUSINESS-REVIEW.md"
        self.pack.write_text("# Nghiệp vụ\n", encoding="utf-8")
        self.ops = self.root / ".ops"
        self.version = self.root / "prototypes" / "demo" / "01-login" / "v1"
        self.meta = self.version.parent / "meta.json"
        self.design = self.version / "design.json"
        self.env = dict(os.environ, MOCKUP_OPS_DIR=str(self.ops))
        (self.root / "bin").mkdir(parents=True)
        shutil.copy2(ROOT / "bin" / "proto", self.root / "bin" / "proto")
        shutil.copytree(ROOT / "templates", self.root / "templates")
        for args in (("init", "-q"), ("config", "user.name", "Test"),
                     ("config", "user.email", "test@example.com"), ("config", "commit.gpgsign", "false")):
            subprocess.run(["git", *args], cwd=self.root, check=True, capture_output=True)

    def proto(self, command, *args, succeeds=True, version="v1"):
        return self.run_proto(command, "demo", "01-login", version, *args, succeeds=succeeds)

    def run_proto(self, *args, succeeds=True):
        result = subprocess.run(
            [sys.executable, "bin/proto", *args],
            cwd=self.root, env=self.env, capture_output=True, text=True,
        )
        output = result.stdout + result.stderr
        self.assertEqual(result.returncode, 0 if succeeds else 1, output)
        return output

    def test_metadata_only_preserves_local_files_and_rejects_drift(self):
        self.proto("new")
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt")
        args = ("--metadata-only", "--to", str(self.project))
        dest = self.mockups / "01-login"
        self.proto("promote", *args, succeeds=False)
        self.assertFalse(dest.exists())
        dest.mkdir()
        for name in ("index.html", "ui-behavior.md"):
            shutil.copy2(self.version / name, dest / name)
        spec = dest / "SPEC-NOTES.md"
        self.proto("promote", *args)
        self.assertNotIn("## 1.", spec.read_text())
        body = b"---\r\n## Custom\r\nA1\r\n---\r\n"
        spec.write_bytes(spec.read_bytes() + b"\n" + body)
        self.proto("new", version="v2")
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt", version="v2")
        self.proto("promote", *args, version="v2", succeeds=False)
        self.assertEqual(self.read_meta()["approved_version"], "v1")
        shutil.copy2(self.version.parent / "v2" / "index.html", dest)
        for _ in range(2):
            self.proto("promote", *args, version="v2")
        self.assertTrue(spec.read_bytes().endswith(body))
        self.assertEqual(spec.read_text().count("BẢN CHỐT"), 1)
        self.assertEqual(spec.read_text().count("`v2` —"), 1)
        self.assertFalse((dest / "REVISIONS.md").exists())
        self.assertIn("`v1`", (dest / "ui-behavior.md").read_text())

    def test_behavior_versions_and_drafts(self):
        self.proto("new")
        doc = self.version / "ui-behavior.md"
        self.assertIn("Mốc thiết kế `v1`", doc.read_text())
        doc.write_text(" ")
        self.assertIn("ui-behavior.md", self.proto("seal", "--by", "PO", succeeds=False))
        doc.write_text("Mốc thiết kế `v1`\nBấm Lưu khi thiếu tên để thử lỗi.")
        draft = self.version / "SPEC-NOTES.draft.md"
        draft.write_text("Nháp")
        self.assertIn("draft", self.proto("seal", "--by", "PO", succeeds=False))
        draft.unlink()
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt")
        self.proto("new", version="v2")
        newer = self.version.parent / "v2" / doc.name
        self.assertEqual(newer.read_text(), doc.read_text().replace("v1", "v2"))
        newer.write_text("Thay đổi")
        self.proto("new", "--force", version="v2")
        self.assertEqual(newer.read_text(), "Thay đổi")
        draft.write_text("Nháp lịch sử")
        self.proto("promote", "--to", str(self.project))
        dest = self.mockups / "01-login"
        self.assertTrue(draft.is_file())
        self.assertFalse((dest / draft.name).exists())
        self.assertEqual((dest / doc.name).read_bytes(), doc.read_bytes())
        self.assertIn(doc.name, (dest / "SPEC-NOTES.md").read_text())
        doc.write_text("Sửa sau khóa")
        self.assertIn("đã đổi", self.proto("promote", "--to", str(self.project), succeeds=False))
        self.assertIn("Bấm Lưu", (dest / doc.name).read_text())

    def test_versioned_layout(self):
        self.proto("new")
        layout = self.version.parents[1] / "00-layout" / "v1"
        layout.mkdir(parents=True)
        script = layout / "mockup.js"
        script.write_text("// shared")
        (self.version / "index.html").write_text('<script src="../../00-layout/v1/mockup.js"></script>')
        (self.version / "ui-behavior.md").write_text("[Mở](../../02-test/v2-demo/index.html?q=1)")
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt")
        (self.mockups / "00-layout").mkdir()
        shutil.copy2(script, self.mockups / "00-layout")
        self.proto("promote", "--to", str(self.project))
        dest = self.mockups / "01-login"
        self.assertIn("../00-layout/mockup.js", (dest / "index.html").read_text())
        self.assertEqual((dest / "ui-behavior.md").read_text(), "[Mở](../02-test/index.html?q=1)")
        script.write_text("// changed")
        self.assertIn("Khung", self.proto("promote", "--to", str(self.project), succeeds=False))

    def test_phase_handoff_reports_and_rejects_wrong_checkout(self):
        branch = "phase/demo-p05-mockups"
        target = self.project / ".worktrees" / "phase-demo-p05-mockups"
        (self.mockups / "handoff.json").write_text(json.dumps({"P05": branch}), encoding="utf-8")
        for args in (("init", "-q"), ("-c", "user.name=Test", "-c", "user.email=test@example.com",
                                       "-c", "commit.gpgsign=false", "commit", "--allow-empty", "-qm", "Base"),
                     ("worktree", "add", "-qb", branch, str(target))):
            subprocess.run(["git", *args], cwd=self.project, check=True, capture_output=True)

        self.proto("new", "--phase", "P05")
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt")
        status = ("status", "--project", "demo", "--phase", "P05")
        self.assertIn("chưa bàn giao", self.run_proto(*status))
        next_step = self.proto("next", "--project-path", str(self.project))
        self.assertIn(f"--to {target.resolve()}", next_step)
        self.assertIn("sai đích", self.proto("promote", "--to", str(self.project), "--skip-review", succeeds=False))
        delivered = target / "docs" / "02-mockups" / "01-login"
        self.assertFalse(delivered.exists())
        self.assertFalse((self.mockups / "01-login").exists())

        self.proto("promote", "--to", str(target))
        self.assertEqual(self.read_version()["promoted_to"], branch)
        self.assertNotIn("promoted_to", self.read_meta())
        manifest = json.loads((self.root / "prototypes.json").read_text(encoding="utf-8"))
        self.assertNotIn("promoted_to", manifest["projects"][0]["features"][0])
        self.assertIn("đã xác minh bàn giao", self.run_proto(*status))

        # Bản chốt theo luồng cũ có thể đã bàn giao dù chưa có dấu khóa.
        approved = self.read_meta()
        unlocked = self.read_meta()
        unlocked["versions"][0]["sealed"] = False
        unlocked["versions"][0].pop("human_approval")
        self.meta.write_text(json.dumps(unlocked), encoding="utf-8")
        next_step = self.proto("next", "--project-path", str(self.project))
        self.assertIn("đã chốt (chưa khóa)", next_step)
        self.assertIn("đã xác minh bàn giao", next_step)
        self.assertNotIn("proto promote", next_step)
        self.meta.write_text(json.dumps(approved), encoding="utf-8")
        (delivered / "index.html").write_text("<p>Khác bản đã duyệt</p>", encoding="utf-8")
        self.assertIn("tệp bàn giao không khớp", self.run_proto(*status, "--brief"))
        self.assertIn("tệp bàn giao không khớp", self.proto("next"))

        meta = self.read_meta()
        meta["promoted_to"] = str(self.project)
        self.meta.write_text(json.dumps(meta), encoding="utf-8")
        self.assertIn("bàn giao sai đích", self.run_proto(*status))

    def report(self, filename, content="verdict: PASS\n"):
        path = self.ops / "reviews" / "demo" / "01-login" / "v1" / filename
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")

    def read_meta(self):
        return json.loads(self.meta.read_text(encoding="utf-8"))

    def read_version(self):
        return self.read_meta()["versions"][0]

    def test_human_approval_survives_without_local_review_reports(self):
        self.proto("new")
        self.report("human.md", "Cần kiểm tra trước khi chốt.\n")
        self.assertIn("Tầng 1", self.proto("seal", "--by", "PO", succeeds=False))
        self.proto("seal", "--by", "PO", "--human-review", "  ", succeeds=False)
        self.report("business-r1.md", "verdict: BLOCKER\n- [BLOCKER] B-01: Chưa đạt\n")
        self.proto("seal", "--by", "PO", "--human-review", "Đã xem và duyệt bản hiện tại")
        self.assertEqual(self.read_version()["human_approval"]["by"], "PO")
        shutil.rmtree(self.ops)
        self.proto("promote", "--to", str(self.project))
        self.assertEqual(self.read_meta()["approved_version"], "v1")
        self.assertTrue(self.read_version()["promoted_at"])
        self.assertFalse(self.design.exists())
        self.assertFalse((self.mockups / "01-login" / "design.json").exists())
        (self.version / "index.html").write_text("<p>Phiên bản đã đổi</p>", encoding="utf-8")
        self.assertIn("đã đổi", self.proto("promote", "--to", str(self.project), succeeds=False))

    def test_business_exemption_keeps_core_review_required(self):
        self.proto("new", "--title", "Đăng nhập", "--business-review", "off")
        original = self.meta.read_bytes()
        meta = self.read_meta()
        self.assertEqual((meta["project"], meta["slug"], meta["title"]), ("demo", "01-login", "Đăng nhập"))
        self.assertFalse(self.read_version()["sealed"])
        self.proto("new", "--force", "--business-review", "required")
        self.assertEqual(self.meta.read_bytes(), original)
        self.proto("new", "--business-review", "required", version="v2")
        self.assertEqual([v["business_review"] for v in self.read_meta()["versions"]], ["off", "required"])
        self.assertNotIn("→ Tầng 2", self.proto("review-prep"))
        self.assertIn("Tầng 1", self.proto("seal", "--by", "PO", succeeds=False))
        self.report("core-r1.md")
        self.report("business-r1.md", "verdict: BLOCKER\n")
        self.proto("seal", "--by", "PO")
        self.assertTrue(self.read_version()["sealed"])
        self.proto("promote", "--to", str(self.project))

    def test_auto_and_legacy_require_business_when_pack_exists(self):
        self.proto("new")
        self.report("core-r1.md")
        self.assertIn("Tầng 2", self.proto("seal", "--by", "PO", succeeds=False))
        meta = self.read_meta()
        del meta["versions"][0]["business_review"]
        self.meta.write_text(json.dumps(meta), encoding="utf-8")
        self.assertIn("Tầng 2", self.proto("seal", "--by", "PO", succeeds=False))
        self.report("business-r1.md")
        self.proto("seal", "--by", "PO")
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt bản đã khóa")
        shutil.rmtree(self.ops)
        self.proto("promote", "--to", str(self.project))
        self.assertFalse(self.design.exists())

    def test_legacy_design_file_is_imported_when_promoted(self):
        self.proto("new", "--business-review", "off")
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt")
        meta = self.read_meta()
        entry = meta["versions"][0]
        approval = entry.pop("human_approval")
        self.design.write_text(json.dumps({
            "project": "demo", "screen_code": "01-login", "version": "v1",
            "business_review": entry.pop("business_review"), "human_approval": approval,
        }), encoding="utf-8")
        self.meta.write_text(json.dumps(meta), encoding="utf-8")
        original = self.design.read_bytes()
        self.proto("promote", "--to", str(self.project))
        self.assertEqual(self.read_version()["business_review"], "off")
        self.assertEqual(self.read_version()["human_approval"], approval)
        self.assertEqual(self.design.read_bytes(), original)
        self.assertFalse((self.mockups / "01-login" / "design.json").exists())

    def test_required_applies_even_without_local_business_pack(self):
        self.pack.unlink()
        self.proto("new", "--business-review", "required")
        self.report("core-r1.md")
        self.assertIn("Tầng 2", self.proto("seal", "--by", "PO", succeeds=False))
        self.assertIn("cần gói nghiệp vụ", self.proto("review-prep", "--tier", "business", succeeds=False))
        self.proto("seal", "--by", "PO", "--human-review", "Đã xác nhận chốt")


if __name__ == "__main__":
    unittest.main()
