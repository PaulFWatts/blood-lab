# Packages and First-Party Libraries

> **Source & Attribution:** Exported directly from `blood guide packages` in [Blood](https://github.com/anomalyco/blood) `v0.0.23` (also mirrored in [Bloodletter's Manual](https://bloodletter.vibes.dev/#/manual)). Licensed under the [MIT License](./LICENSE).

One `package.blood` per package; `workspace.blood` groups members. `blood show` and `blood map` cover `std`, every workspace member and the packages you've added.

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
        Grant { via: ["http", "schedule"], caps: [.Clock] }
        Grant { via: ["http", "tls"], caps: [.Fs] }
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Only `name` is required: up to 128 ASCII letters, digits, `_`, `-` and `.`, such as `app` or `ui.app`. Each part between dots starts with a letter or `_`.

- **Programs:** every public `fn main()` in your package is a program: `blood run app.tools.main`. `entry` is the default. If it's set, other `main`s can't `provide { std.Unsafe }`. In a workspace, a member that others depend on may get no host access in its `main`s until you set its `entry`.
- **Sources:** `.Blood` fetches at your compiler's `vX.Y.Z` tag. `.Path { path: "../shared" }` names a workspace folder relative to this package; without `source`, find the member by name. `.Git { url, tag | branch | rev, path? }` names a repository (`path` picks a subfolder). `package.lock` pins contents.
- **Capabilities:** `caps` limits host access to what you list: any of `.Fs .Net .Process .Env .Stdio .Tty .Clock .Random .Db .Scheduler`, or `[]` for none. Without `caps`, all of them are allowed. `std.perf.now_ns()` reads a clock without `.Clock`, and `dbg` prints without `.Stdio`. `caps` limits what the package's own code may `provide`, what its `main`s may need and what you can grant to dependencies. Tests also get `test_caps`. For a workspace dependency, your `caps` and its `Dep.caps` must both cover what it declares and passes on (in `test_deps`, your `test_caps` count too).
- **In your own workspace, set `caps` in every package you want to limit.** One without it may use any of them, even if your `caps` and its `Dep.caps` are `[]`. And `caps` doesn't limit what a caller passes in: a function with `needs { std.sys.Env }` can read the environment even if its package has `caps: []`.
- **Packages you download are checked for what they need, too.** If one of their functions needs access that you haven't granted, `blood check` refuses it. A direct dependency may need what its `Dep { caps }` lists, or less if its own `caps` says so. A package you don't depend on directly needs a `Grant` if it asks for access, and `via` starts at the package you added. `blood pkg add http` prints these lines (`--caps` covers only the `Dep`). Then run `blood pkg lock`. A package in your `deps` can't also have a `Grant`.
- **`grants`** go in `workspace.blood`, or in `package.blood` if there's no workspace. Those in a fetched package don't count, and its `test_deps` aren't fetched.
- **C code** needs `ffi`, `allow_ffi` or `allow_callbacks`: see `blood guide ffi`.
- **Other fields:** `trust`, `version`, `src`, `batches`, `unloaded`, and `toolchain` if there's no workspace. A name can't be in both `deps` and `test_deps`.

## Workspace and tests

```blood
Workspace { members: ["app", "pkg/*"] }
```

`members` is required (`pkg/*` is one level, `pkg/**` all of them). The optional fields are `grants`, `toolchain` (see Compiler version below) and `default` (no effect yet). A command covers every member unless you name what to check or test. Start with `blood new [PATH]` (`--lib`, `--workspace`), then `blood check && blood test && blood build app.main -o ./demo` (Clang 16+).

Put tests in a sibling `foo_tests.blood` (`*_spec.blood`, `tests.blood` and inline `test` also work). Without `batches`, test files go in their own batch that builds skip. With it, say so yourself: `Batch { name: "tests", marks: [.Test, .Leaf], include: [...], exclude: [...] }`. The first batch that matches a file claims it. In a workspace, these paths start at its root (`pkg/app/*.blood`), otherwise at the package. Here `*` matches in subfolders too, and a folder's name covers everything in it.

## `blood pkg`

```sh
blood pkg add csv                      # one of Blood's own packages
blood pkg add github:owner/repo@v1.0.0 # a Git tag or 40-hex SHA
blood pkg add ../local-lib             # a workspace member
blood pkg remove NAME [--test] [--dry-run]
blood pkg update [NAME] [--dry-run] [--offline]
blood pkg lock [--offline]
blood pkg fetch [--offline]
blood pkg why NAME
blood pkg info NAME
```

`add` also takes `--name`, `--test`, `--path`, `--hash`, `--caps`, `--allow-ffi`, `--allow-callback IDENT`, `--dry-run` and `--offline`; a Git URL takes one of `--tag`, `--branch` or `--rev`.

`.Blood` uses the release tag, so `csv@ref`, `--tag`, `--branch` and `--rev` are refused. Between releases a source build can keep the last version number while `std` changes. To match that build, use its full lowercase commit SHA for each direct dependency: change `http`'s `source` to `.Git { url: "https://github.com/anomalyco/blood.git", rev: "SHA", path: "pkg/http" }`, keep `caps` and `grants`, then run `blood pkg lock`. Workspace siblings follow that commit.

**Publishing:** there's no central registry. Run `blood new mylib --lib`, push it to Git and tag it (`git tag v0.1.0 && git push --tags`). Others add `github:owner/mylib@v0.1.0`, with `--path` for a folder in a bigger repository. Put its programs, such as examples, in a workspace member of their own. A `main` in the library's package has to be granted the access it needs wherever it's fetched, and one that provides a host layer such as `std.tasks.PoolTasks` is refused there.

## Compiler version

`toolchain: "X.Y.Z"` pins the compiler (no `v`; if too old, the error names the oldest allowed). Put it in `workspace.blood`, or `package.blood` without a workspace. `blood` checks your folder and parents, switches before loading, and asks before downloading a missing one.

```sh
blood toolchain use X.Y.Z      # write the pin
blood toolchain install X.Y.Z  # download a version
blood toolchain default X.Y.Z  # point ~/.blood/bin/blood at an installed version
blood toolchain list           # * marks the version you're running
```

`BLOOD_TOOLCHAIN=X.Y.Z` overrides the pin; `BLOOD_TOOLCHAIN=local` ignores it. `BLOOD_TOOLCHAIN_AUTO=1` skips asking, even with no terminal. Otherwise it fails without a terminal, in CI, or under agents; `=0`, `BLOOD_OFFLINE=1`, `--offline` and `--frozen` always refuse. Downloads and `default` don't work on Windows yet: [install each version yourself](https://github.com/anomalyco/blood/blob/v0.0.23/docs/releasing.md#use-a-release-in-another-repository).

Blood's own packages lock to `refs/tags/vX.Y.Z`, so run `blood pkg update` after changing `X.Y.Z`.

## Environment variables

- `BLOOD_TOOLCHAIN_REPO=owner/repo`: the GitHub repository for compilers and Blood's own packages, normally `anomalyco/blood`. If it's unset, compiler downloads try `BLOOD_RELEASE_REPO`.
- `BLOOD_PKG_OFFICIAL_REPO`: changes the official repository URL, keeping the release tag for `.Blood`. Use `https://` or a clone's full path.
- `BLOOD_PKG_CACHE`: package cache (outside checkout); default `~/.cache/blood/v1/pkgs` (`%LOCALAPPDATA%\blood\cache\v1\pkgs` on Windows).
- `BLOOD_PKG_ALLOW_LOCAL=1`: for testing, lets packages you fetch depend on local `file://` repositories. Your own `deps` never need it.
- `BLOOD_STD_STORE`: the precompiled standard library, normally the `std-store` folder beside `blood`. Outside a workspace with `std/package.blood` (and for single-file `blood run`), `0`, lowercase `off`/`none`, or blank turns it off with no `std` fallback until you unset it or set it to a `std-store` path. A path is ignored when `blood` switches versions (disabled values stay set).

Keep these set for `blood check`, `test` and `build` too, not only for `blood pkg`. For a private GitHub repository, run `gh auth login` for compilers, and set up Git credentials for packages, for example with `gh auth setup-git`.

See also: `blood guide std`, `blood guide language`, `blood guide ui`. This list is [`pkg/README.md`](https://github.com/anomalyco/blood/blob/v0.0.23/pkg/README.md):

# Blood packages

Blood's own packages. With a released compiler, `blood pkg add csv` fetches the matching version, and `blood map 'csv.*' --docs` then lists what it offers. Most have a README. Packages marked *early* have had the least testing and use, so expect more bugs and changes there.

> **Warning:** Blood's cryptography and TLS are early pre-alpha and unaudited: `std.crypto`, BLAKE3 in `std.hash`, `bls`, `kzg`, `merkle`, `secp256k1`, `tls`, and anything built on them, such as `jwt`. Don't use them in production.

## Data formats

- `arrow` (early): Apache Arrow arrays, record batches, compute kernels and IPC files
- `cbor` (early): CBOR encoding and decoding
- `config`: settings merged from `.env` and TOML, with secrets kept out of errors
- `csv`: CSV and TSV reading and writing
- `gguf` (early): GGUF model headers, metadata and tensor tables
- `html` (early): entities and escaping
- `md`: Markdown and GFM to HTML or terminal text
- `mermaid`: Mermaid diagrams, laid out and exported as SVG
- `msgpack` (early): MessagePack encoding and decoding
- `parquet` (early): reads Apache Parquet files
- `pdf`: reads, splits and merges PDFs, and extracts raw text
- `proto`, `proto.gen`: Protobuf encoding, decoding and code generation
- `semver` (early): semantic versions and version requirements
- `toml`: parses, edits and formats TOML, keeping comments
- `xml`: scans XML 1.0 a chunk at a time
- `yaml` (early): parses and writes YAML 1.2.2

## Compression and archives

- `brotli`: decodes Brotli
- `lz4` (early): LZ4 blocks and frames
- `snappy` (early): Snappy blocks and frames
- `tar`: tar archives (USTAR, PAX and GNU)
- `xz` (early): XZ and LZMA2
- `zip`: ZIP archives

Gzip, Deflate and Zstandard are in `std.compress`.

## Databases

- `bsqlite`, `bsqlite.cabi`: reads and writes SQLite 3 files, also from C and WebAssembly
- `kv`: an embedded key-value store
- `pg`: a PostgreSQL client
- `redis` (early): a Redis client
- `sql`, `sql.sqlite`, `sql.pg`: one interface for SQL databases, on `bsqlite` or `pg`

## Networking

- `grpc`: gRPC clients and servers
- `http`: HTTP/1.1 and HTTP/2 clients and servers, routing, SSE and WebSockets
- `http.h3` (early): HTTP/3 over `quic`
- `http.tls`: HTTPS for `http` clients
- `jsonrpc` (early): JSON-RPC 2.0 messages, clients and servers
- `jwt` (early): signs and verifies JSON Web Tokens
- `mcp`, `mcp.stdio` (early): MCP server and stdio
- `quic` (early): QUIC through ngtcp2 and OpenSSL
- `tls`, `tls.io`: TLS 1.3 and certificate checks; only `tls.io` uses sockets

## Text and search

- `ansi`: finds terminal control sequences in text
- `diff`: diffs, patches and three-way merges
- `fuzzy`: scored fuzzy matching for pickers
- `grammar`: constrains model output to a JSON Schema, regex or EBNF grammar
- `regex`: regular expressions
- `syntax`: a fast lexer for highlighting ten languages
- `tree_sitter`: runs Tree-sitter grammars, with incremental edits

## Collections and numbers

- `bitmap` (early): dense and Roaring bitmaps
- `blas`, `blas.cblas` (early): vector and matrix routines, in Blood or on Accelerate and OpenBLAS
- `cache` (early): bounded caches with LRU or TinyLFU eviction and expiry
- `decimal` (early): exact decimal arithmetic for money
- `graph` (early): graphs, traversals and shortest paths
- `kmeans`: k-means clustering
- `math`: 2D and 3D vectors, matrices and quaternions
- `math.tex`: parses and lays out LaTeX math
- `pool`: bounded pools for connections and other resources
- `ratelimit` (early): token-bucket rate limits
- `rational` (early): exact fractions
- `schedule`: retry and repeat schedules with jitter
- `sketch` (early): Bloom and cuckoo filters, HyperLogLog, Count-Min and KLL
- `trie` (early): radix tries and IP routing tables
- `uint` (early): 128, 256 and 512-bit unsigned integers

## Cryptography

- `bls` (early): BLS12-381 signatures, through the native `blst` library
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
- `ui.inbox`, `ui.inbox.darwin`: bring background results to the UI thread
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
- `jni` (early): Java Native Interface bindings
- `log`: where `std.Log` output goes: stderr, files or memory
- `log.otlp`: sends `std.Log` output to an OpenTelemetry collector
- `lua` (early): sandboxed Lua 5.1 interpreter
- `metrics` (early): Prometheus counters, gauges and histograms
- `objc`: Objective-C interop
- `otel` (early): OpenTelemetry tracing
- `verify`: property tests, model checking and simulation
- `walk`: walks directories, following `.gitignore`
- `watch`, `watch.cabi`: watches a directory tree for changes, also from C
