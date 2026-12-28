# 02 — Blood WASM Hello World GUI

A modern, interactive Hello World web application whose entire greeting engine, UTF-8 text analytics, and session history are written in **Blood** and compiled to **WebAssembly** (`wasm32-unknown-unknown`), paired with a zero-dependency browser GUI.

## What this project demonstrates

- **Blood → WebAssembly (`cdylib`)**: Compiles [main.blood](main.blood) directly to `web/wasm_hello_gui.wasm` using `blood build --target wasm32-unknown-unknown --emit cdylib` (which automatically exports linear `memory`, `blood_alloc`, `blood_free`, and all `@export` functions).
- **Safe state across WASM calls without mutable globals or `std.Unsafe`**: Session state (`AppState`) lives inside Blood behind an opaque `u64` handle managed by `std.hot.try_box_new` / `try_with_box` / `try_with_box_mut` / `try_box_drop`.
- **Typed JSON over the WASM C ABI**: `@derive(std.Json)` decodes `GreetingRequest` directly from raw `[u8]` slices and encodes `AppSnapshot` back into caller-allocated linear memory.
- **Unicode-aware Blood stdlib in the browser**: Computes exact UTF-8 scalar character counts (`std.text.char_count`), UTF-8 byte lengths, word counts, and Unicode uppercasing (`std.text.upper`) inside WASM—try the `世界 🌍` preset to compare characters vs. bytes.
- **Modern browser GUI**: Zero build tools or JS frameworks—semantic HTML5, layered modern CSS (`@layer`, `color-scheme`, `light-dark()`, `:has()`, `oklch()`), a two-state light/dark theme toggle, live preview on every keystroke, persistent WASM state history, and a built-in WASM Bridge Inspector.

## Project layout

| File | Role |
| --- | --- |
| [package.blood](package.blood) | Standalone Blood package manifest with `ffi: Ffi { symbols: ["app_*"] }` |
| [main.blood](main.blood) | Pure greeting logic, `std.hot` session state, `@export` WASM ABI functions, and optional CLI `main()` |
| [main_tests.blood](main_tests.blood) | Native unit tests covering formatting, multibyte UTF-8 metrics, history bounds, JSON wire format, and C-ABI round-trips |
| [web/index.html](web/index.html) | Semantic HTML5 interface + WASM Bridge Inspector |
| [web/styles.css](web/styles.css) | Modern light/dark design system with layered CSS and accessible focus/motion support |
| [web/app.js](web/app.js) | ES module loader and `BloodWasmBridge` (`blood_alloc`/`blood_free`, `TextEncoder`/`TextDecoder`, `memory.grow`-safe views) |

## Prerequisites

1. **Blood toolchain** (`v0.0.23+`, tested on `v0.0.26`): `blood --version`
2. **Clang 16+** and **`wasm-ld`** (provided by LLVM's `lld` package):
   - **Arch / Omarchy Linux:** `sudo pacman -S lld`
   - **Debian / Ubuntu:** `sudo apt install -y clang lld`
   - **Fedora:** `sudo dnf install -y clang lld`
   - **macOS:** `brew install lld` *(if `wasm-ld` is not on your `PATH`, pass `BLOOD_WASM_LD=/path/to/wasm-ld`)*
3. **A local static HTTP server** (such as `python3`, included on Linux/macOS). Browsers block `fetch()` of `.wasm` modules over `file://`, so the page must be served over `http://localhost`.

## Build

Run all commands from inside `02-wasm-hello-gui/`:

```sh
cd 02-wasm-hello-gui
```

### 1. Check, lint, and test the Blood code

```sh
blood check && blood lint && blood test
```

### 2. Compile Blood to WebAssembly

```sh
blood build wasm_hello_gui --target wasm32-unknown-unknown --emit cdylib --opt s -o web/wasm_hello_gui.wasm
```

- `--target wasm32-unknown-unknown --emit cdylib` builds a standalone browser WebAssembly library and exports linear `memory`, `blood_alloc`, `blood_free`, and the `app_*` symbols.
- `--opt s` optimizes for smaller `.wasm` binary size (and avoids Clang 23.1.5's `-O2`/`-O3` loop-vectorization warning; you can also use `--dev` for fastest iteration or `--release` on Clang 23.1.8+).
- `web/wasm_hello_gui.wasm` is gitignored (`*.wasm` in the root `.gitignore`), so rebuild it whenever you edit `main.blood`.

## Run in the browser

Start a local HTTP server serving the `web/` directory:

```sh
python3 -m http.server 8080 --directory web
```

*(Prefer Node? `npx serve web` or `python3 -m http.server` both work—Python 3 serves `.wasm` with `application/wasm` automatically.)*

Then open:

```text
http://localhost:8080
```

### Things to try in the UI

- Type any name (or click the **World**, **Blood**, **WebAssembly**, or **世界 🌍** presets) to watch live previews update on every keystroke via `app_preview`.
- Switch styles (**Friendly**, **Formal**, **Enthusiastic**, **Pirate**, **Haiku**) and toggle **Include emoji** or **Unicode uppercase**.
- Click **Say Hello & Record** to store entries inside Blood's WASM linear memory (`app_greet`), and **Reset** to clear them (`app_reset`).
- Expand **WASM Bridge Inspector** at the bottom to inspect the exported WASM symbols, binary/memory size, and the exact JSON sent to and returned from Blood.

## Optional: native CLI smoke test

[main.blood](main.blood) also includes a small `main()` entry point so you can smoke-test the greeting formatter directly from the terminal:

```sh
blood run
blood run -- Blood
```

## Exported WASM C ABI

| Export | Signature (`wasm32`) | Purpose |
| --- | --- | --- |
| `app_init` | `() -> u64` | Allocates `AppState` via `std.hot` and returns an opaque handle (`0` on failure) |
| `app_preview` | `(handle: u64, req_ptr, req_len, out_ptr, out_len) -> i32` | Computes a live `AppSnapshot` JSON preview without mutating history |
| `app_greet` | `(handle: u64, req_ptr, req_len, out_ptr, out_len) -> i32` | Records a greeting into `AppState` (newest 8) and writes `AppSnapshot` JSON |
| `app_reset` | `(handle: u64, out_ptr, out_len) -> i32` | Clears session history and returns a clean `AppSnapshot` JSON |
| `app_destroy` | `(handle: u64) -> u32` | Drops the `AppState` handle (`1` ok, `0` invalid) |
| `blood_alloc` / `blood_free` | `(size, align) -> ptr` / `(ptr, size)` | Allocates and frees JS↔WASM scratch buffers inside linear memory |

Return codes for `app_preview`, `app_greet`, and `app_reset`: `>= 0` bytes written to `out`, `-1` invalid handle, `-2` malformed JSON, `-3` output buffer too small (the JS bridge automatically doubles the buffer and retries).
