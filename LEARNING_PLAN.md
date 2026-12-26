# Blood Learning Plan

A hands-on, full-spectrum curriculum for learning [Blood](https://github.com/anomalyco/blood) (`v0.0.23+`) that pairs:

1. **[Bloodletter](https://bloodletter.vibes.dev/)** — an interactive, MIT-licensed course (63 short lessons, 84 compiler-checked exercises, and spaced repetition; offline manual mirrored in [docs/bloodletter/](docs/bloodletter/README.md)).
2. **Official Blood Guides** — `blood guide <topic>` offline reference docs (mirrored in [docs/blood-guides/](docs/blood-guides/README.md)).
3. **Hands-on `blood-lab` Packages** — standalone numbered root folders (`01-hello-world/`, `02-.../`) built and verified locally with `blood check && blood lint && blood test`.

**Recommended loop per phase:** Read & solve the linked Bloodletter interactive chapter(s) first (great for fast muscle memory and spaced-repetition review), then build and verify the matching `blood-lab` project locally.

---

## Phase 0 — Environment & Tooling

*Docs: [Bloodletter — Making a program](docs/bloodletter/programs.md) · [Bloodletter — Editors](docs/bloodletter/editors.md) · [Docs Hub](docs/README.md)*

- [x] Install Blood toolchain (`v0.0.23`) and add `~/.blood/bin` to `PATH`
- [x] Install native toolchain (`clang` 16+ and `lld`) and verify native `blood test`, `blood run`, `blood build`
- [x] Create `blood-lab` repo with `README.md`, `AGENTS.md`, and `LEARNING_PLAN.md`
- [x] Configure Blood IDE extension (`blood lsp` + syntax highlighting) in Antigravity IDE
- [x] Import [Bloodletter Manual](docs/bloodletter/README.md) and [Blood Official Guides](docs/blood-guides/README.md) into `docs/`
- [ ] Explore offline docs: browse [docs/README.md](docs/README.md) and run `blood guide`, `blood guide list`, and `blood guide std`
- [ ] Bookmark [bloodletter.vibes.dev](https://bloodletter.vibes.dev/) (or optionally install the [Bloodletter Linux desktop app](https://github.com/aewing/bloodletter/releases/latest)) for interactive exercises and spaced repetition

---

## Phase 1 — Language Foundations

*Bloodletter: [Ch. 01 Basics](docs/bloodletter/language/01-basics.md) · [Ch. 02 Structs and enums](docs/bloodletter/language/02-structs-and-enums.md) · [Ch. 04 Lists, maps and text](docs/bloodletter/language/04-lists-maps-and-text.md) · [Ch. 07 Programs and packages](docs/bloodletter/language/07-programs-and-packages.md) · [Ch. 08 Generics and traits](docs/bloodletter/language/08-generics-and-traits.md)*
*Guides: [overview](docs/blood-guides/overview.md) · [language](docs/blood-guides/language.md) · [style](docs/blood-guides/style.md) · [naming](docs/blood-guides/naming.md)*

### Bloodletter Interactive Chapters (28 lessons)
- [ ] Complete **Ch. 01 — Basics** (6 lessons: functions, numbers, `if`/`else`, overflow, loops, text) — [offline](docs/bloodletter/language/01-basics.md) · [interactive](https://bloodletter.vibes.dev/#/learn/functions)
- [ ] Complete **Ch. 02 — Structs and enums** (7 lessons: structs, methods, enums, `match`, options, `@derive`, refinement types) — [offline](docs/bloodletter/language/02-structs-and-enums.md) · [interactive](https://bloodletter.vibes.dev/#/learn/structs)
- [ ] Complete **Ch. 04 — Lists, maps and text** (6 lessons: lists, list comprehensions, closures, sorting, maps, splitting/joining) — [offline](docs/bloodletter/language/04-lists-maps-and-text.md) · [interactive](https://bloodletter.vibes.dev/#/learn/lists)
- [ ] Complete **Ch. 07 — Programs and packages** (6 lessons: `main`, CLI args, namespaces, packages, `pub`/`priv`, capabilities) — [offline](docs/bloodletter/language/07-programs-and-packages.md) · [interactive](https://bloodletter.vibes.dev/#/learn/main)
- [ ] Complete **Ch. 08 — Generics and traits** (3 lessons: generic functions, trait bounds, traits) — [offline](docs/bloodletter/language/08-generics-and-traits.md) · [interactive](https://bloodletter.vibes.dev/#/learn/generic-functions)

### Lab `01-hello-world/` — First Blood Program
- [x] Create standalone package (`package.blood`, `main.blood`, `main_tests.blood`, `README.md`)
- [x] Read optional CLI arg via `std.sys.Env.arg(0)` (`??` fallback) and write output with `std.sys.Stdio.write_out`
- [x] Test pure logic (`greet`) and effectful output (`provide { std.sys.Stdio.Capture }`)
- [x] Pass `blood check`, `blood lint`, `blood test`, `blood run`, and `blood build`

### Lab `02-syntax-and-types/` — Types, Pattern Matching & Control Flow
- [ ] Practice `struct`, `enum`, `@derive(Copy, Eq, Show)`, refinement types (`where`), `match` with guards, `if x is .Some(v)`, and `let ... else`
- [ ] Write tail-style loops (`loop (acc: u64 = 0) { ... continue(...) }`) and `for i in 0..n` / `1..=n`
- [ ] Use closures (`xs.filter { x => ... }`, trailing blocks), list comprehensions, and basic generics + traits
- [ ] Inspect signatures in your package using `blood map --sig` and `blood show`

---

## Phase 2 — Ownership Without GC or Lifetimes

*Bloodletter: [Ch. 03 Ownership](docs/bloodletter/language/03-ownership.md)*
*Guides: [ownership](docs/blood-guides/ownership.md) · [traps](docs/blood-guides/traps.md)*

### Bloodletter Interactive Chapter (10 lessons)
- [ ] Complete **Ch. 03 — Ownership** (10 lessons: borrow, `mut`, `move`, `clone`, views, returning views, removing list items, moving struct fields, one-writer rule, linear types) — [offline](docs/bloodletter/language/03-ownership.md) · [interactive](https://bloodletter.vibes.dev/#/learn/borrow)

### Lab `03-ownership-and-borrows/` — Borrows, `mut`, `move`, and Views
- [ ] Experiment with borrow vs `mut` vs `move` call-site annotations and observe Blood's ownership diagnostics (`moved_read_param`, `use_after_move`, `convention_mismatch`)
- [ ] Work with zero-RC 24-byte buffers (`str`, `Vec<T>`, `Box<T>`), `get_view` vs `get_cloned`, and `std.mem.take`/`replace`
- [ ] Build a `linear struct` (must-use resource handle) and enforce explicit consumption / cleanup
- [ ] Use `provide { std.mem.Arena } { ... }` for scoped arena allocation and verify `defer` / `errdefer` cleanup order

---

## Phase 3 — Effects, Error Handling & Capabilities

*Bloodletter: [Ch. 05 Handling failures](docs/bloodletter/language/05-handling-failures.md) · [Ch. 06 Services](docs/bloodletter/language/06-services.md) · [Programs & Capabilities](docs/bloodletter/programs.md#capabilities)*
*Guides: [effects](docs/blood-guides/effects.md) · [packages](docs/blood-guides/packages.md)*

### Bloodletter Interactive Chapters (8 lessons)
- [ ] Complete **Ch. 05 — Handling failures** (5 lessons: `fails`, `?`, `??` fallbacks, `catch`, `defer` cleanup) — [offline](docs/bloodletter/language/05-handling-failures.md) · [interactive](https://bloodletter.vibes.dev/#/learn/failing)
- [ ] Complete **Ch. 06 — Services** (3 lessons: `needs`, implementing a `layer`, `provide`) — [offline](docs/bloodletter/language/06-services.md) · [interactive](https://bloodletter.vibes.dev/#/learn/needs)

### Lab `04-effects-and-services/` — `needs`, `fails`, `provide`, and `caps`
- [ ] Define a custom error type (`fail .Variant`) and propagate/handle errors with `?`, `??`, and `try { ... } catch { ... }`
- [ ] Write a custom service (e.g., `Clock` or `Store`) with two `provide` implementations (real + in-memory fake)
- [ ] Lock down host access in `package.blood` using explicit `caps: [...]` and verify `blood check` rejects undeclared host effects
- [ ] Use `std.sys.MemFs` to test filesystem code with zero real disk I/O

---

## Phase 4 — Testing Superpowers & Verification

*Bloodletter: [Ch. 09 Tests and contracts](docs/bloodletter/language/09-tests-and-contracts.md)*
*Guides: [testing](docs/blood-guides/testing.md)*

### Bloodletter Interactive Chapter (3 lessons)
- [ ] Complete **Ch. 09 — Tests and contracts** (3 lessons: writing tests, `requires` preconditions, `@budget` memory limits) — [offline](docs/bloodletter/language/09-tests-and-contracts.md) · [interactive](https://bloodletter.vibes.dev/#/learn/tests)

### Lab `05-property-and-model-testing/` — Shrinking, Fuzzing & Model Checking
- [ ] Write property-based tests using `(seed: u64, mut random: std.Tape)` and intentionally plant a bug to watch `blood test` shrink it
- [ ] Replay a shrunk failure with `--replay TOKEN` and sweep seeds with `--seeds` / `--fuzz`
- [ ] Add `pkg/verify` (`blood pkg add --test verify`) and write a finite state-machine model check exploring reachable states
- [ ] Test temporary filesystem workflows with `std.r#test.TempDir` and compare `--engine vm` vs `--engine native`

---

## Phase 5 — Bytes, Text, JSON & Real CLI Tools

*Bloodletter: [Ch. 11 Bytes and slices](docs/bloodletter/language/11-bytes-and-slices.md) · [Ch. 12 Standard library](docs/bloodletter/language/12-standard-library.md) · [Stdlib Manual](docs/bloodletter/README.md#standard-library-reference-12-pages)*
*Guides: [bytes](docs/blood-guides/bytes.md) · [std](docs/blood-guides/std.md)*

### Bloodletter Interactive Chapters (11 lessons)
- [ ] Complete **Ch. 11 — Bytes and slices** (3 lessons: bytes/text conversion, slices, reading binary data) — [offline](docs/bloodletter/language/11-bytes-and-slices.md) · [interactive](https://bloodletter.vibes.dev/#/learn/bytes-and-text)
- [ ] Complete **Ch. 12 — Standard library** (8 lessons: parsing numbers, sets, files, paths, durations, dates, JSON structs, JSON cursor) — [offline](docs/bloodletter/language/12-standard-library.md) · [interactive](https://bloodletter.vibes.dev/#/learn/parsing)

### Lab `06-cli-and-formats/` — `@derive(cli.Command)`, `Bytes`, UTF-8 & JSON
- [ ] Build a structured CLI using `@derive(cli.Command)` with flags, positionals, defaults, and exit status `-> u8`
- [ ] Manipulate binary/text data with `std.bytes.Bytes` (endianness, UTF-8 boundaries with `.chars()` / `.floor_char_boundary`)
- [ ] Serialize and deserialize typed configs with `@derive(std.Json)` (`std.json.encode`, `decode`, `Cursor`, `format_pretty`)
- [ ] Add a first-party format package (`csv`, `toml`, or `regex`) via `blood pkg add` and inspect `package.lock`

---

## Phase 6 — Structured Concurrency & Determinism

*Bloodletter: [Ch. 10 Concurrency](docs/bloodletter/language/10-concurrency.md) · [Stdlib — Tasks](docs/bloodletter/stdlib/tasks.md)*
*Guides: [concurrency](docs/blood-guides/concurrency.md)*

### Bloodletter Interactive Chapter (3 lessons)
- [ ] Complete **Ch. 10 — Concurrency** (3 lessons: running two tasks side-by-side, parallel lists, starting & joining scoped tasks) — [offline](docs/bloodletter/language/10-concurrency.md) · [interactive](https://bloodletter.vibes.dev/#/learn/side-by-side)

### Lab `07-structured-concurrency/` — `fork`, `race`, Channels & Deterministic Simulation
- [ ] Run parallel work with `fork` and implement a timeout/replica pattern with `race` (verifying automatic cancellation)
- [ ] Test concurrent timing deterministically using `provide { std.tasks.Tasks.Deterministic }`
- [ ] Coordinate tasks with `Channel<T>` / `Sink<T>` and share linear state via `Shared<T>` (`x.share()` inside `fork`)
- [ ] Exercise `Mutex` and `std.sys.PoolTasks` under repeated `--seeds` runs to shake out race conditions

---

## Phase 7 — Batteries-Included `pkg/*` Exploration

*Guides: [packages](docs/blood-guides/packages.md) · [ui](docs/blood-guides/ui.md)*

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

*Guides: [perf](docs/blood-guides/perf.md) · [ffi](docs/blood-guides/ffi.md)*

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

---

## Acknowledgements

- **[Bloodletter](https://bloodletter.vibes.dev/)** ([aewing/bloodletter](https://github.com/aewing/bloodletter)) — Copyright (c) 2026 Bloodletter contributors, [MIT License](docs/bloodletter/LICENSE). Course structure, 63 language lessons, standard library manual, and program/editor guides mirrored in [docs/bloodletter/](docs/bloodletter/README.md).
- **[Blood](https://github.com/anomalyco/blood)** ([blood-lang.org](https://blood-lang.org/)) — Copyright (c) 2026 Anomaly, [MIT License](docs/blood-guides/LICENSE). Official toolchain and built-in `blood guide` reference manuals mirrored in [docs/blood-guides/](docs/blood-guides/README.md).
