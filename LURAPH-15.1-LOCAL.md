# Luraph 15.1 Native — local setup

This engine runs on your own PC, not GitHub Pages. The UI sends the source to the local Prometheuss API (`luraph-server.cjs`), which invokes the native CLI. Only analyze scripts you own or are authorized to inspect.

## Requirements
- Windows x64 / Linux x64 / macOS Intel or Apple Silicon (build on the target machine)
- Python 3.10+, Rust stable + Cargo, Git, CMake, and C++ build tools (Windows: MSVC; macOS: Xcode CLT; Linux: GCC/Clang)
- Node.js 18+ and pnpm for the Prometheuss workspace

## Build native engine (from repository root)
```sh
python luraph-native-15.1/tools/build_luau.py --portable --jobs 4
cargo build --locked --release --manifest-path luraph-native-15.1/src/native/Cargo.toml
```
Windows PowerShell uses the same commands; native output is `luraph-deob.exe`.

## Start
```sh
pnpm install
pnpm luraph:server
```
Then start the web UI separately with `pnpm web:dev`. Select **Deobfuscator → Luraph 15.1 Native (Local)**. The local API listens on port 4179 by default. For local browser use, set `VITE_LURAPH_API_URL=http://127.0.0.1:4179` if your Vite proxy/base configuration does not route `/api/luraph` to it.

The native tool can emit a behavior trace when full lifting is unsupported; exit code 0 does not guarantee fully reconstructed source.
