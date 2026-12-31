# Blood Official Built-In Guides (`v0.0.28`)

Offline Markdown exports of every topic from `blood guide <topic>` in [Blood](https://github.com/anomalyco/blood) `v0.0.28` (also mirrored under "Blood's own guides" in [Bloodletter's Manual](https://bloodletter.vibes.dev/#/manual)).

> **Attribution & License:** Content in this directory is generated from the official [Blood](https://github.com/anomalyco/blood) toolchain by Anomaly, licensed under the [MIT License](./LICENSE).

| Topic | Bloodletter Title | Summary |
| --- | --- | --- |
| [`overview`](overview.md) | *(CLI quick reference)* | Default overview: minimal package, 5 core laws, workflow, live verbs |
| [`std`](std.md) | *(CLI quick reference)* | Compact typed everyday std signature card |
| [`language`](language.md) | Syntax | Syntax, types, structs/enums, pattern matching, traits, generics, loops, closures, visibility |
| [`ownership`](ownership.md) | Ownership and memory | Borrows, mut/move at call sites, linear types, 24-byte buffers, views, clone ladder |
| [`effects`](effects.md) | Effects and errors | needs/fails/provide, try/catch, ?/??, defer/errdefer, diagnostic codes |
| [`bytes`](bytes.md) | Bytes and text | Bytes, [u8], str vs Vec<u8>, what copies vs borrows, UTF-8, Reader, bind.Pack |
| [`packages`](packages.md) | Packages | package.blood, workspace.blood, blood pkg, blood toolchain, and a list of Blood's own packages |
| [`concurrency`](concurrency.md) | Concurrency | Tasks, PoolTasks, scoped parallelism, channels, Mutex, atomics, cancellation |
| [`testing`](testing.md) | Testing | test blocks, assert, dbg(), TempDir, MemFs, blood test flags, --seeds, pkg/verify |
| [`ui`](ui.md) | User interfaces | pkg/ui native GUI, pkg/tui terminal UI, pkg/terminal (App, Style, tokens) |
| [`perf`](perf.md) | Performance | blood profile, blood bench, @budget, @overflow, SIMD, hidden clones, files and sockets |
| [`ffi`](ffi.md) | C code and WebAssembly | Declaring C code, extern service, @export, abi.C, library builds, WebAssembly |
| [`style`](style.md) | Style | Everyday Prefer/Avoid idioms, package/file layout, visibility, fluent config, build DSLs |
| [`naming`](naming.md) | Naming | Canonical vocabulary, lookup/ownership suffixes, predicates, avoiding stutter |
| [`traps`](traps.md) | Common mistakes | Common compiler/runtime traps, CLI refusals, and what Blood does not have yet |
| [`upgrading`](upgrading.md) | Upgrading | `blood update`, `toolchain use`, `UPGRADE.md`, `api-diff.txt`, `pkg update`, `rewrite`, `lint --fix` |
