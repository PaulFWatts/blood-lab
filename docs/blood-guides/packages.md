# Packages and First-Party Libraries

> **Source & Attribution:** Exported directly from `blood guide packages` in [Blood](https://github.com/anomalyco/blood) `v0.0.28` (also mirrored in [Bloodletter's Manual](https://bloodletter.vibes.dev/#/manual)). Licensed under the [MIT License](./LICENSE).

One `package.blood` per package; `workspace.blood` groups members. `blood show`/`map` cover `std`, workspace members and added packages. Before writing any reusable helper, run `blood pkg search [QUERY...]` (offline) and preview with `blood pkg add NAME --dry-run` (`pkg info` reads `package.lock`/workspace only).

## Manifest (`package.blood`)

```blood
Package {
    name: "app"
    entry: "app.main" // `blood run` starts this
    deps: [
        Dep { name: "regex", source: .Blood }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    test_deps: [Dep { name: "verify", source: .Blood }]
    grants: [
        Grant { via: ["http", "schedule"], source: .Blood, caps: [.Clock] }
        Grant { via: ["http", "tls"], source: .Blood, caps: [.Fs] }
        Grant { via: ["http", "tls.io"], source: .Blood, caps: [.Fs, .Net] }
    ]
}
```

Only `name` is required: <=128 ASCII letters, digits, `_`, `-`, `.`; each segment starts with a letter or `_` (not `_` or a Windows device name; fetched: `[a-z][a-z0-9_]*`).

- **Programs & scripts:** each `pub fn main()` is a program (`blood run app.tools.main`); `entry` is default (other `main`s can't `provide { std.Unsafe }`). `blood run script.blood -- args` runs an isolated `std`-only script (`std` needs `std-store`, no `pkg/` deps; inside a package without `src:`, give it a `namespace`, `unloaded`, or its own `package.blood`). A member in `deps` can't `provide { std.sys.Host }` in `main` or carry `needs` in a binary-entry `main` unless at `.` or its `name` equals or is the longest dot-segment prefix of root `package.blood`'s `entry` (no `-` to `_` folding); its `entry` is only a default.
- **Sources:** `.Blood` fetches at your compiler's `vX.Y.Z` tag. `.Path { path: "../shared" }` names a workspace folder relative to this package; without `source`, find the member by name. `.Git { url, tag | branch | rev, path? }` names a repository (`path` picks a subfolder). `package.lock` pins contents.
- **Capabilities:** `caps` limits host access to `.Fs .Net .Process .Env .Stdio .Tty .Clock .Random .Db .Scheduler`, or `[]` for none (omitted: all locally, none when fetched). `std.perf.now_ns()` needs no `.Clock`, and `dbg` needs no `.Stdio`. `caps` bounds what the package may `provide`, what its `main`s may need, and what you grant to deps. Tests also get `test_caps`. For a workspace dep, your `caps` and its `Dep.caps` must both cover what it declares and passes on (`test_caps` count in `test_deps`).
- **Set `caps` on every workspace member to limit it** (omitted allows all even if `Dep.caps` is `[]`). `caps` does not block caller-passed `needs { std.sys.Env }`.
- **Fetched packages:** `blood check` refuses ungranted access. Direct deps get at most `Dep { caps }`, narrowed by their own `caps`. Transitive deps need a `Grant` with `via` (from a direct dep) and `source` (`.Blood` or `.Git { url, path? }`). `blood pkg add` prints missing flags and `Grant`s without editing: add `Grant`s, then re-run (or add `Dep` + `Grant`s, then `blood pkg lock`). Direct deps can't have a `Grant`.
- **`grants`** go in `workspace.blood`, or standalone `package.blood`. Keep one `Grant` per target (last name in `via`), merge `caps`, `allow_ffi` and `allow_callbacks`, and root `via` in `deps` outside tests; `via` only covers missing `caps` on its final parent and `allow_ffi` along that chain. Fetched `grants` are ignored and their `test_deps` aren't fetched.
- **C code** needs `ffi`, `allow_ffi` or `allow_callbacks`: see `blood guide ffi`.
- **Windows:** PE `VERSIONINFO` uses `name` and SemVer `version` (parts `<= 65535`). Optional `windows: Windows { icon, product, description, company, copyright }` needs no `ffi` or `rc.exe`: strings (non-empty, `<= 512` UTF-16 units) map to `ProductName`, `FileDescription`, `CompanyName`, `LegalCopyright`; `icon` is a package-relative `.ico` (`<= 64` images, 4 MiB, group 1).
- **Other fields:** `trust`, `version`, `src`, `batches`, `unloaded`, and `toolchain` (standalone). A name can't be in both `deps` and `test_deps`.

## Workspace and tests

```blood
Workspace { members: ["app", "pkg/*"] }
```

`members` is required (`pkg/*` is one level, `pkg/**` all). Optional: `grants`, `toolchain` (below), `default` (no effect yet). Commands cover every member unless you name what to check or test. Start: `blood new [PATH]` (`--lib`, `--workspace`), then `blood test` / `blood build app.main -o ./demo`.

Put tests in a sibling `foo_tests.blood` (`*_spec.blood`, `tests.blood` and inline `test` also work). Without `batches`, test files get their own batch (skipped by builds). With it, add `Batch { name: "tests", marks: [.Test, .Leaf], include: [...], exclude: [...] }` (first match wins; paths from workspace or package root; `*` crosses subfolders).

## `blood pkg`

```sh
blood pkg search [QUERY...] # offline catalog (omit for all)
blood pkg add csv # first-party (--dry-run previews)
blood pkg add github:owner/repo@v1.0.0 # tag or 40/64-hex SHA
blood pkg add ../local-lib # workspace member
blood pkg remove NAME [--test] [--dry-run] # prunes grants
blood pkg update [NAME] [--dry-run] [--offline]
blood pkg lock [--offline]
blood pkg fetch [--offline]
blood pkg why NAME
blood pkg info NAME # package.lock/workspace only
```

`add` also takes `--name`, `--test`, `--path`, `--hash`, `--caps`, `--allow-ffi`, `--allow-callback IDENT`, `--dry-run` and `--offline`; a Git URL takes one of `--tag`, `--branch` or `--rev`.

`.Blood` pins the release tag (`csv@ref`, `--tag`/`--branch`/`--rev` refused). Between releases, pin direct deps to a full lowercase SHA via `.Git { url: "https://github.com/anomalyco/blood.git", rev: "SHA", path: "pkg/http" }` (keeping `caps`/`grants`), then `blood pkg lock`; siblings follow.

**Publishing:** no central registry. Run `blood new mylib --lib`, push to Git and tag (`git tag v0.1.0 && git push --tags`). Others add `github:owner/mylib@v0.1.0` (`--path` for a subfolder). Put programs like examples in their own workspace member. A `main` in the library package needs its access granted wherever fetched, and one providing a host layer like `std.tasks.PoolTasks` is refused there.

## Compiler version

`toolchain: "X.Y.Z"` pins the compiler (no `v`; if too old, the error names the oldest allowed). Put it in `workspace.blood`, or standalone `package.blood`. `blood` searches upward, switches before loading, and prompts before downloading.

```sh
blood toolchain use X.Y.Z      # write the pin
blood toolchain install X.Y.Z  # download a version
blood toolchain default X.Y.Z  # point ~/.blood/bin/blood at an installed version
blood toolchain list           # * marks the version you're running
```

`BLOOD_TOOLCHAIN=X.Y.Z` overrides the pin; `BLOOD_TOOLCHAIN=local` ignores it. `BLOOD_TOOLCHAIN_AUTO=1` skips asking, even with no terminal. Otherwise it fails without a terminal, in CI, or under agents; `=0`, `BLOOD_OFFLINE=1`, `--offline` and `--frozen` always refuse. Downloads and `default` don't work on Windows yet: [install each version yourself](../releasing.md#use-a-release-in-another-repository).

Blood's own packages lock to `refs/tags/vX.Y.Z`, so run `blood pkg update` after changing `X.Y.Z`.

## Environment variables

- `BLOOD_TOOLCHAIN_REPO=owner/repo`: GitHub repo for compilers and Blood's own packages (default `anomalyco/blood`). If unset, compiler downloads try `BLOOD_RELEASE_REPO`.
- `BLOOD_PKG_OFFICIAL_REPO`: overrides the official repo URL, keeping the `.Blood` release tag. Use `https://` or a clone's full path.
- `BLOOD_PKG_CACHE`: package cache (outside checkout); default `~/.cache/blood/v1/pkgs` (`%LOCALAPPDATA%\blood\cache\v1\pkgs` on Windows).
- `BLOOD_PKG_ALLOW_LOCAL=1`: for testing, lets fetched packages depend on local `file://` repos. Your own `deps` never need it.
- `BLOOD_STD_STORE`: precompiled `std` (default: `std-store` beside `blood`). `0`, lowercase `off`/`none`, or blank disables it until unset or set to a path: with local `std/package.blood`, matching POSIX `build`/`run` stages `std/` instead; elsewhere (and for single-file `blood run`), there is no `std` fallback. Paths are ignored on version switch; off values stay set.

Keep these set for `check`/`test`/`build` too. Private GitHub repos: `gh auth login` and `gh auth setup-git`.

See also: `blood guide std`, `blood guide language`, `blood guide ui`. This list is [`pkg/README.md`](../../pkg/README.md):

# Blood packages

Blood's packages. `blood pkg add csv` fetches the matching release; `blood map 'csv.*' --docs` lists its API. Most have a README. *Early* ones are less tested; expect more bugs and changes.

> **Warning:** Blood's cryptography and TLS are early pre-alpha and unaudited: `std.crypto`, BLAKE3 in `std.hash`, `bls`, `kzg`, `merkle`, `secp256k1`, `tls`, and anything built on them, such as `jwt`. Don't use them in production.

## Data formats

- `arrow` (early): Apache Arrow arrays, record batches, compute kernels and IPC files
- `cbor` (early): CBOR encoding and decoding
- `config`: settings from `.env` (dotenv) and TOML, secrets kept out of errors
- `csv`: CSV and TSV reading and writing
- `gguf` (early): GGUF model headers, metadata and tensor tables
- `html` (early): entities and escaping
- `md`: Markdown and GFM to HTML or terminal text
- `mermaid`: Mermaid diagrams, laid out and exported as SVG
- `msgpack` (early): MessagePack encoding and decoding
- `parquet` (early): reads and writes Parquet
- `pdf`: reads, splits and merges PDFs, and extracts raw text
- `proto`, `proto.gen`: Protobuf encoding, decoding and code generation
- `semver` (early): semantic versions and version requirements
- `toml`: parses, edits and formats TOML, keeping comments
- `xml`: scans XML 1.0 a chunk at a time
- `yaml` (early): parses and writes YAML 1.2.2

## Compression and archives

- `brotli`: Brotli codec
- `lz4` (early): LZ4 blocks and frames
- `snappy` (early): Snappy blocks and frames
- `tar`: tar archives (USTAR, PAX and GNU)
- `xz` (early): XZ and LZMA2
- `zip`: ZIP archives

Gzip, Deflate and Zstandard are in `std.compress`.

## Databases

- `bsqlite`, `bsqlite.cabi`: reads and writes SQLite 3 files (plus C/Wasm)
- `kv`: an embedded key-value store
- `pg`: a PostgreSQL client
- `redis` (early): a Redis client
- `sql`, `sql.sqlite`, `sql.pg`: one interface for SQL databases, on `bsqlite` or `pg`

## Networking

- `grpc`: gRPC clients and servers
- `http`: HTTP/1.1 and HTTP/2 clients/servers, routing, OpenAPI, SSE and WebSockets
- `http.h3` (early): HTTP/3 over `quic`
- `http.tls`: HTTPS for `http` clients (unaudited; not for production)
- `jsonrpc` (early): JSON-RPC 2.0 messages, clients and servers
- `jwt` (early): signs and verifies JSON Web Tokens
- `mcp`, `mcp.client`, `mcp.events`, `mcp.http`, `mcp.oauth`, `mcp.process`, `mcp.skills`, `mcp.stdio`, `mcp.tasks`, `mcp.testing` (early): MCP server, client and extensions
- `quic` (early): QUIC through ngtcp2 and OpenSSL
- `tls`, `tls.io`: TLS 1.3 and certificate checks; only `tls.io` uses sockets (unaudited; not for production)
- `tls.awslc` (early): AWS-LC `tls.Tls`

## Text and search

- `ansi`: finds terminal control sequences in text
- `diff`: diffs, patches and three-way merges
- `fuzzy`: scored fuzzy matching for pickers
- `grammar`: constrains model output to a JSON Schema, regex or EBNF grammar
- `regex`: regular expressions
- `syntax`: a fast lexer for highlighting ten languages
- `text.font` (early): TrueType/OpenType parser
- `tree_sitter`: runs Tree-sitter grammars, with incremental edits

## Collections and numbers

- `bitmap` (early): Roaring bitmaps
- `blas`, `blas.cblas` (early): vector and matrix routines, in Blood or on Accelerate and OpenBLAS
- `cache` (early): bounded LRU/TinyLFU caches with TTL/TTI and single-flight loading
- `decimal` (early): exact decimal arithmetic for money
- `graph` (early): graphs, traversals and shortest paths
- `kmeans`: k-means clustering
- `math`: 2D and 3D vectors, matrices and quaternions
- `math.tex`: parses and lays out LaTeX math
- `pool`: bounded pools for connections and other resources
- `ratelimit` (early): token-bucket and GCRA rate limits
- `rational` (early): exact fractions
- `schedule`: retry/repeat schedules: backoff, jitter and 5-field cron
- `sketch` (early): Bloom and cuckoo filters, HyperLogLog, Count-Min and KLL
- `trie` (early): radix tries and IP routing tables
- `uint` (early): 128, 256 and 512-bit unsigned integers

## Cryptography

- `bls` (early): BLS12-381 signatures, through the native `blst` library
- `crypto` (early): swappable `Crypto` service
- `crypto.awslc` (early): AWS-LC and Argon2 `crypto.Crypto`
- `kzg` (early): KZG polynomial commitments, through `blst`
- `merkle` (early): Merkle trees and inclusion proofs
- `secp256k1` (early): ECDSA verification and key recovery, through `libsecp256k1`

## Interfaces

- `ui`: native windows on macOS, Linux and Windows, plus iOS, Android and the web
- `ui.app`: runs a desktop `ui` app
- `ui.desktop`: file dialogs, links, dock badges and notifications on macOS; dialogs and links on Windows
- `ui.terminal`: a terminal pane for `ui`
- `ui.android`, `ui.web`: the Android and browser hosts
- `tui`: full-screen and inline terminal apps
- `terminal`: terminal screens, input decoding and drawing, under `tui`
- `vt`: a terminal emulator without a window
- `pty`: starts programs in a pseudo-terminal
- `ui.authority`, `ui.doc`, `ui.handoff`, `ui.render_plan`, `ui.tokens`: the parts `ui` and `tui` are built from

## Graphics, audio and time

- `audio`, `audio.sfx`: sound synthesis, scores and ready-made effects
- `color`: color spaces, corrections and `.cube` LUTs
- `ffv1` (early): reads and writes FFV1 lossless video frames
- `flac` (early): reads and writes FLAC audio
- `gpu`: building blocks for GPU hosts, with a simulator for tests
- `image`, `image.cabi`: decodes, resizes and encodes images, also from C and WebAssembly
- `materials`: twenty OpenPBR materials and procedural surfaces
- `motion`: springs, easing curves and sequences
- `noise`: seeded procedural noise
- `shader`: WGSL fragment shaders that also run on the CPU
- `svg`: parses SVG and draws it on the CPU
- `time`: time zones
- `timeline`: frame and shutter timing for video

## Systems and testing

- `abi`: C, Metal, WGSL and HLSL headers from Blood structs
- `binfmt`: ELF, Mach-O, PE, archives and DWARF line tables
- `blood_core`: shared types for assets, snapshots and caches
- `git` (early): reads a local Git repository: index, objects, refs, history, diffs and status
- `git.config` (early): lexes Git config bytes
- `jni` (early): Java Native Interface bindings
- `log`: where `std.Log` output goes: stderr, files or memory
- `lua` (early): sandboxed Lua 5.1 interpreter
- `metrics` (early): Prometheus counters, gauges and histograms
- `objc`: Objective-C interop
- `otel` (early): OpenTelemetry tracing and codecs
- `otel.grpc` (early): OTLP/gRPC export for traces, metrics and logs
- `otel.http` (early): OTLP/HTTP export and `std.Log` sink
- `verify`: property tests, model checking and simulation
- `walk`: walks directories, following `.gitignore`
- `watch`, `watch.cabi`: watches a directory tree for changes, also from C
