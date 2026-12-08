# Fast Luraph v15.1 Deobfuscator

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](legal/LICENSE)

An offline Luau analysis tool. It identifies supported Luraph formats, captures their VM state, and lifts the recovered control flow into readable Luau for review. It can also produce a behavior trace. Use it on scripts you own or have permission to analyze.

The main CLI is written in Rust and supports Luraph v14, v15, and v15.1. Rust handles capture, constant-recovery rounds, and control-flow analysis. The native Walk can handle some dispatchers with one captured prototype and concrete state. Complex symbolic lifting and Luau generation still use Python or PyPy.

## Quick start

Build the patched Luau tools and optimized Rust CLI on the machine that will run them. The same source build works on Windows x64, Linux x64, macOS Intel, and macOS Apple Silicon. Install Python 3.10+, Rust stable, Git, CMake, and a C++ toolchain; Node.js 18+ is needed for the reference CLI and tests.

~~~sh
python tools/build_luau.py --portable --jobs 4
cargo build --locked --release --manifest-path src/native/Cargo.toml

# Detect, recover, or capture a behavior trace
src/native/target/release/luraph-deob examples/dispatcher-v14.luau -o output/example.luau
src/native/target/release/luraph-deob input.lua --detect
src/native/target/release/luraph-deob input.lua --no-devirt
~~~

On Windows, use `src/native/target/release/luraph-deob.exe`. The Node reference CLI is available with `node src/node/cli.js <input>` or `npm start -- <input>`. Luau binaries are placed under `src/bin/<os>-<arch>/`; `LUAU_BIN` and `LUAU_AST_BIN` can override them.

By default, the tool writes the result to `output/<filename>` beside the input. The `-o` option applies to one input. The CLI may return a trace when it cannot lift an input. A trace can return exit code `0`. An `error("devirt:` marker identifies an unresolved part of a lifted result.

For a bot or a service, see the [CLI integration guide](BOT-INTEGRATION.md).

## CLI options

| Option | Effect |
|---|---|
| `-o, --output <file>` | Set the output path for one input |
| `--detect` | Identify the format by inspecting the input text |
| `--no-devirt` | Capture a behavior trace |
| `--best` | Race several lifting candidates and keep the strongest result |
| `--debug` | Keep capture files and intermediate results |
| `--timeout <seconds>` | Set the wall-clock limit per Luau run. Default is 90 seconds |
| `--budget <seconds>` | Set the time budget inside the Luau environment. Default is 30 seconds |
| `--max-runs <n>` | Limit capture attempts. Default is 12 |
| `--devirt-rounds <n>` | Limit lifting rounds, subject to the per-candidate cap |
| `--cfg-json <json\|@file>` | Load offline harness configuration |

`PYTHON_BIN` selects the Python interpreter. `DEOB_PYPY` sets a PyPy path. With the default configuration, the CLI prefers PyPy when available for prototype captures of at least 2 MiB. `DEVIRT_MAX_FULL_LIFTS` defaults to 4 per candidate, and `DEOB_CANDIDATE_TIMEOUT_MS` defaults to 300,000 milliseconds.

## Build and test

The Luau builder pins [Luau 0.739](https://github.com/luau-lang/luau/releases/tag/0.739), applies this project's runtime patches, and writes tools to the current OS/architecture directory. On macOS it uses Apple Clang without unsupported static-link flags; Windows uses MSVC when available; Linux/GCC builds use optimized release flags. Each build targets the host OS and architecture.

~~~sh
python tools/build_luau.py --portable --jobs 4
cargo fmt --manifest-path src/native/Cargo.toml -- --check
cargo test --locked --manifest-path src/native/Cargo.toml
cargo build --locked --release --manifest-path src/native/Cargo.toml
npm test
~~~

The CI matrix builds and tests Windows x64, Linux x64, macOS Intel, and macOS Apple Silicon. Set `DEOB_ROOT` only when running the CLI outside the source checkout. When `pypy3` is installed and available on `PATH`, large captures can use PyPy automatically; set `PYTHON_BIN` or `DEOB_PYPY` to override interpreter selection.

## Performance

Use the Rust `--release` build for normal runs. Its native Walk handles supported concrete dispatchers without launching the symbolic Python lifter. For larger symbolic lifts, installing PyPy and making `pypy3` available on `PATH` enables automatic selection; `--best` remains available to race candidates when completeness matters more than CPU/memory use. The chunk-hash hot loop uses a bit mask when the protocol modulus is a power of two.

The table below is a historical Windows baseline, not a current cross-platform promise. The large regression fixture is not included in this repository, so reproduce timing comparisons with the same authorized input, interpreter, machine, and CLI options.

In the Windows comparison recorded before this release was packaged, each v15.1 input was run once per CLI with the same interpreter in each pair. The outputs were identical byte for byte. Times measure the whole CLI invocation. Block counts are from the control-flow graph before structuring.

| v15.1 sample | Node/Python reference | Rust CLI | Functions | Recovered blocks | Unresolved blocks |
|---|---:|---:|---:|---:|---:|
| `2153b779fa7a87f2` | 4.50 s | 4.38 s | 3 | 6 | 0 |
| `390ea6acb88b8f9f` | 3.48 s | 3.49 s | 1 | 1 | 0 |
| `cf96f658de290478` | 6.25 s | 5.72 s | 2 | 13 | 0 |
| `e20f3887d419069f` | 3.18 s | 3.28 s | 3 | 5 | 0 |
| `99ba879f8b2ec51c` | 179.15 s | 177.47 s | 665 | 7,685 | 3 |
| **Total** | **196.56 s** | **194.33 s** | **674** | **7,710** | **3** |

In a separate synthetic v14 test, the median dropped from 466 ms to 129 ms across seven runs per build, with the same output. That test uses the native Walk.

The bundled Windows rebuild recovered 665 functions from the large fixture, with 3 unresolved blocks and zero unstructured jumps. The output passed the Luau parser. That validation run took 213.68 s.

## Project layout

| Path | Role |
|---|---|
| `src/node/` | Node CLI and reference driver |
| `src/python/engine/` | Symbolic VM lifting, control-flow reconstruction, and Luau generation |
| `src/python/bridge.py` | Worker bridge shared by the Rust and Node CLIs |
| `src/native/` | Rust CLI, capture, native Walk, and graph analysis |
| `src/runtime/` | Offline Luau harness and datatype models |
| `src/resources/` | Shared protocol configuration |
| `src/bin/<os>-<arch>/` | Local Luau executables for the current target |
| `src/tests/` | Cross-platform helper tests |
| `tools/`, `docs/`, `examples/` | Build/maintenance tools, documentation, and synthetic samples |

## License and credits

Project code is distributed under the [MIT License](legal/LICENSE). The combined engine preserves the original copyright notice for caomod2077, also credits serversadzzz.

See [third-party notices](legal/THIRD-PARTY-NOTICES.md) for Luau, the Rust build, and the Unicode data. This project is independent of Luraph and Roblox.
