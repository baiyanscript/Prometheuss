import sys
import unittest
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parents[1] / "python" / "engine"
sys.path.insert(0, str(ENGINE_DIR))

from paths import BIN_DIR, PROTOCOL_FILE, RUNTIME_DIR, platform_key


class PlatformPathsTests(unittest.TestCase):
    def test_platform_aliases(self):
        self.assertEqual(platform_key("win32", "AMD64"), "windows-x86_64")
        self.assertEqual(platform_key("linux", "x86_64"), "linux-x86_64")
        self.assertEqual(platform_key("darwin", "x86_64"), "macos-x86_64")
        self.assertEqual(platform_key("darwin", "arm64"), "macos-aarch64")

    def test_assets_resolve_from_src_tree(self):
        self.assertTrue((RUNTIME_DIR / "envlog.luau").is_file())
        self.assertTrue(PROTOCOL_FILE.is_file())
        self.assertEqual(BIN_DIR.parent.name, "bin")

    def test_unknown_architecture_is_rejected(self):
        with self.assertRaises(ValueError):
            platform_key("darwin", "mips")


if __name__ == "__main__":
    unittest.main()
