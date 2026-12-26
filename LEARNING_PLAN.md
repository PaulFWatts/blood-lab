# Blood Learning Plan

A hands-on, full-spectrum curriculum for learning [Blood](https://github.com/anomalyco/blood) (`v0.0.23+`) through small, self-contained lab projects.

Each phase pairs Blood's built-in offline guides (`blood guide <topic>`) with concrete experiments in numbered root folders (`01-hello-world/`, `02-.../`). Tick items off as you complete and verify each lab (`blood check && blood lint && blood test`).

---

## Phase 0 — Environment & Tooling

- [x] Install Blood toolchain (`v0.0.23`) and add `~/.blood/bin` to `PATH`
- [x] Install native toolchain (`clang` 16+ and `lld`) and verify native `blood test`, `blood run`, `blood build`
- [x] Create `blood-lab` repo with `README.md`, `AGENTS.md`, and `LEARNING_PLAN.md`
- [ ] Explore offline docs: run `blood guide`, `blood guide list`, and `blood guide std`

---

## Phase 1 — Language Foundations

*Guides: `blood guide overview`, `blood guide language`, `blood guide style`, `blood guide naming`*

### Lab `01-hello-world/` — First Blood Program
- [x] Create standalone package (`package.blood`, `main.blood`, `main_tests.blood`, `README.md`)
- [x] Read optional CLI arg via `std.sys.Env.arg(0)` (`??` fallback) and write output with `std.sys.Stdio.write_out`
- [x] Test pure logic (`greet`) and effectful output (`provide { std.sys.Stdio.Capture }`)
- [x] Pass `blood check`, `blood lint`, `blood test`, `blood run`, and `blood build`

### Lab `02-syntax-and-types/` — Types, Pattern Matching & Control Flow
- [ ] Practice `struct`, `enum`, `@derive(Copy, Eq, Show)`, `match` with guards, `if x is .Some(v)`, and `let ... else`
- [ ] Write tail-style loops (`loop (acc: u64 = 0) { ... continue(...) }`) and `for i in 0..n` / `1..=n`
- [ ] Use closures (`xs.filter { x => ... }`, trailing blocks) and basic generics + traits
- [ ] Inspect signatures in your package using `blood map --sig` and `blood show`

---

## Phase 2 — Ownership Without GC or Lifetimes

*Guides: `blood guide ownership`, `blood guide traps`*

### Lab `03-ownership-and-borrows/` — Borrows, `mut`, `move`, and Views
- [ ] Experiment with borrow vs `mut` vs `move` call-site annotations and observe Blood's ownership diagnostics
- [ ] Work with zero-RC 24-byte buffers (`str`, `Vec<T>`, `Box<T>`), `get_view` vs `get_cloned`, and `std.mem.take`/`replace`
- [ ] Build a `linear struct` (must-use resource handle) and enforce explicit consumption / cleanup
- [ ] Use `provide { std.mem.Arena } { ... }` for scoped arena allocation and verify `defer` / `errdefer` cleanup order

---

## Phase 3 — Effects, Error Handling & Capabilities

*Guides: `blood guide effects`, `blood guide packages`*

### Lab `04-effects-and-services/` — `needs`, `fails`, `provide`, and `caps`
- [ ] Define a custom error type (`fail .Variant`) and propagate/handle errors with `?`, `??`, and `try { ... } catch { ... }`
- [ ] Write a custom service (e.g., `Clock` or `Store`) with two `provide` implementations (real + in-memory fake)
- [ ] Lock down host access in `package.blood` using explicit `caps: [...]` and verify `blood check` rejects undeclared host effects
- [ ] Use `std.sys.MemFs` to test filesystem code with zero real disk I/O

---

## Phase 4 — Testing Superpowers & Verification

*Guides: `blood guide testing`*

### Lab `05-property-and-model-testing/` — Shrinking, Fuzzing & Model Checking
- [ ] Write property-based tests using `(seed: u64, mut random: std.Tape)` and intentionally plant a bug to watch `blood test` shrink it
- [ ] Replay a shrunk failure with `--replay TOKEN` and sweep seeds with `--seeds` / `--fuzz`
- [ ] Add `pkg/verify` (`blood pkg add --test verify`) and write a finite state-machine model check exploring reachable states
- [ ] Test temporary filesystem workflows with `std.r#test.TempDir` and compare `--engine vm` vs `--engine native`

---

## Phase 5 — Bytes, Text, JSON & Real CLI Tools

*Guides: `blood guide bytes`, `blood guide std`*

### Lab `06-cli-and-formats/` — `@derive(cli.Command)`, `Bytes`, UTF-8 & JSON
- [ ] Build a structured CLI using `@derive(cli.Command)` with flags, positionals, defaults, and exit status `-> u8`
- [ ] Manipulate binary/text data with `std.bytes.Bytes` (endianness, UTF-8 boundaries with `.chars()` / `.floor_char_boundary`)
- [ ] Serialize and deserialize typed configs with `@derive(std.Json)` (`std.json.encode`, `decode`, `Cursor`, `format_pretty`)
- [ ] Add a first-party format package (`csv`, `toml`, or `regex`) via `blood pkg add` and inspect `package.lock`

---

## Phase 6 — Structured Concurrency & Determinism

*Guides: `blood guide concurrency`*

### Lab `07-structured-concurrency/` — `fork`, `race`, Channels & Deterministic Simulation
- [ ] Run parallel work with `fork` and implement a timeout/replica pattern with `race` (verifying automatic cancellation)
- [ ] Test concurrent timing deterministically using `provide { std.tasks.Tasks.Deterministic }`
- [ ] Coordinate tasks with `Channel<T>` / `Sink<T>` and share linear state via `Shared<T>` (`x.share()` inside `fork`)
- [ ] Exercise `Mutex` and `std.sys.PoolTasks` under repeated `--seeds` runs to shake out race conditions

---

## Phase 7 — Batteries-Included `pkg/*` Exploration

*Guides: `blood guide packages`, `blood guide ui`*

Pick any (or all) of these self-contained labs using Blood's first-party ecosystem:

### Lab `08-sqlite-or-kv/` — Embedded Persistence
- [ ] Build a small local store/CLI backed by `pkg/bsqlite` (or `pkg/sql` + `pkg/sql.sqlite`, or `pkg/kv`) with migration & query tests

### Lab `09-http-service/` — HTTP Client & Server
- [ ] Build a tiny JSON HTTP service with `pkg/http` (routing, SSE or WebSocket, capability `grants` in `package.blood`) and integration tests

### Lab `10-tui-app/` — Terminal UI
- [ ] Build an interactive terminal dashboard/picker with `pkg/tui` + `pkg/terminal` (and optionally `pkg/fuzzy`)

### Lab `11-mcp-or-tool/` — Developer Tooling / MCP
- [ ] Experiment with `pkg/mcp` (`mcp.stdio`), `pkg/diff`, `pkg/walk`, or `pkg/git` to build a small developer utility

---

## Phase 8 — Performance, FFI & WebAssembly

*Guides: `blood guide perf`, `blood guide ffi`*

### Lab `12-perf-and-budgets/` — Benchmarking, Profiling & Zero-Alloc Paths
- [ ] Write benchmarks and run `blood bench` (plus `--compare`)
- [ ] Profile allocations with `blood profile --alloc` / `--heap-live`
- [ ] Enforce zero heap allocations in a hot path using `@budget(max_heap_allocs: 0)` and `.clear()` buffer reuse
- [ ] Explore `@overflow(wrap)` and eliminate hidden clones

### Lab `13-ffi-and-wasm/` — C Interop & WebAssembly
- [ ] Export a Blood function to C (`@export`, `blood build --emit staticlib` or `cdylib`, `pkg/abi`) or call a C function via `extern service`
- [ ] Compile a small Blood module to WebAssembly (`--target wasm32-...`, requires `wasm-ld`) and inspect its size

---

## Phase 9 — Capstone Experiment

### Lab `14-capstone/` — Mini End-to-End Blood Project
- [ ] Combine effects, ownership, structured concurrency, a `pkg/*` library, and property/deterministic tests into one small real tool
- [ ] Verify clean `blood check`, `blood lint`, `blood test`, `blood bench`, and release `blood build`
- [ ] Document architecture notes and lessons learned about Blood in `14-capstone/README.md`
