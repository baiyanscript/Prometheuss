"""Shared locations and platform naming for the Python engine."""

from pathlib import Path
import platform
import sys


def platform_key(system=None, machine=None):
    system = sys.platform if system is None else system
    machine = platform.machine() if machine is None else machine

    if system in ("win32", "windows", "cygwin"):
        os_name = "windows"
    elif system in ("darwin", "macos"):
        os_name = "macos"
    elif system.startswith("linux"):
        os_name = "linux"
    else:
        raise ValueError(f"Unsupported operating system: {system}")

    aliases = {
        "x64": "x86_64",
        "amd64": "x86_64",
        "x86_64": "x86_64",
        "arm64": "aarch64",
        "aarch64": "aarch64",
    }
    arch = aliases.get(str(machine).lower())
    if arch is None:
        raise ValueError(f"Unsupported CPU architecture: {machine}")
    return f"{os_name}-{arch}"


PROJECT_ROOT = Path(__file__).resolve().parents[3]
SOURCE_ROOT = PROJECT_ROOT / "src"
RUNTIME_DIR = SOURCE_ROOT / "runtime"
PROTOCOL_FILE = SOURCE_ROOT / "resources" / "protocol.json"
BIN_DIR = SOURCE_ROOT / "bin" / platform_key()
