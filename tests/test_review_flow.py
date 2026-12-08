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
        self.design = self.version / "design.json"
        self.env = dict(os.environ, MOCKUP_OPS_DIR=str(self.ops))
        (self.root / "bin").mkdir(parents=True)
        shutil.copy2(ROOT / "bin" / "proto", self.root / "bin" / "proto")
        shutil.copytree(ROOT / "templates", self.root / "templates")
        for args in (("init", "-q"), ("config", "user.name", "Test"),
                     ("config", "user.email", "test@example.com"), ("config", "commit.gpgsign", "false")):
            subprocess.run(["git", *args], cwd=self.root, check=True, capture_output=True)

    def proto(self, command, *args, succeeds=True):
        result = subprocess.run(
            [sys.executable, "bin/proto", command, "demo", "01-login", "v1", *args],
            cwd=self.root, env=self.env, capture_output=True, text=True,
        )
        output = result.stdout + result.stderr
        self.assertEqual(result.returncode, 0 if succeeds else 1, output)
        return output

    def report(self, filename, content="verdict: PASS\n"):
        path = self.ops / "reviews" / "demo" / "01-login" / "v1" / filename
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")

    def read_design(self):
        return json.loads(self.design.read_text(encoding="utf-8"))

    def test_human_approval_survives_without_local_review_reports(self):
        self.proto("new")
        self.report("human.md", "Cần kiểm tra trước khi chốt.\n")
        self.assertIn("Tầng 1", self.proto("seal", "--by", "PO", succeeds=False))
        self.proto("seal", "--by", "PO", "--human-review", "  ", succeeds=False)
        self.report("business-r1.md", "verdict: BLOCKER\n- [BLOCKER] B-01: Chưa đạt\n")
        self.proto("seal", "--by", "PO", "--human-review", "Đã xem và duyệt bản hiện tại")
        self.assertEqual(self.read_design()["human_approval"]["by"], "PO")
        shutil.rmtree(self.ops)
        self.proto("promote", "--to", str(self.project))
        self.assertEqual(self.read_design()["status"], "promoted")
        self.assertEqual((self.mockups / "01-login" / "design.json").read_bytes(), self.design.read_bytes())
        (self.version / "index.html").write_text("<p>Phiên bản đã đổi</p>", encoding="utf-8")
        self.assertIn("đã đổi", self.proto("promote", "--to", str(self.project), succeeds=False))

    def test_business_exemption_keeps_core_review_required(self):
        self.proto("new", "--title", "Đăng nhập", "--business-review", "off")
        original = self.design.read_bytes()
        design = self.read_design()
        self.assertEqual((design["project"], design["screen_code"], design["title"], design["status"]),
                         ("demo", "01-login", "Đăng nhập", "draft"))
        self.proto("new", "--force", "--business-review", "required")
        self.assertEqual(self.design.read_bytes(), original)
        self.assertNotIn("→ Tầng 2", self.proto("review-prep"))
        self.assertIn("Tầng 1", self.proto("seal", "--by", "PO", succeeds=False))
        self.report("core-r1.md")
        self.report("business-r1.md", "verdict: BLOCKER\n")
        self.proto("seal", "--by", "PO")
        self.assertEqual(self.read_design()["status"], "sealed")
        self.proto("promote", "--to", str(self.project))

    def test_auto_and_legacy_require_business_when_pack_exists(self):
        self.proto("new")
        self.report("core-r1.md")
        self.assertIn("Tầng 2", self.proto("seal", "--by", "PO", succeeds=False))
        self.design.unlink()
        self.assertIn("Tầng 2", self.proto("seal", "--by", "PO", succeeds=False))
        self.report("business-r1.md")
        self.proto("seal", "--by", "PO")
        self.proto("seal", "--by", "PO", "--human-review", "Đã duyệt bản đã khóa")
        shutil.rmtree(self.ops)
        self.proto("promote", "--to", str(self.project))
        self.assertFalse(self.design.exists())

    def test_required_applies_even_without_local_business_pack(self):
        self.pack.unlink()
        self.proto("new", "--business-review", "required")
        self.report("core-r1.md")
        self.assertIn("Tầng 2", self.proto("seal", "--by", "PO", succeeds=False))
        self.assertIn("cần gói nghiệp vụ", self.proto("review-prep", "--tier", "business", succeeds=False))
        self.proto("seal", "--by", "PO", "--human-review", "Đã xác nhận chốt")


if __name__ == "__main__":
    unittest.main()
