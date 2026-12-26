# blood-lab

A public playground and structured learning lab for experimenting with the [Blood](https://github.com/anomalyco/blood) programming language.

Each experiment lives in its own numbered, standalone Blood package at the repository root (`01-hello-world/`, `02-.../`, etc.) so every lab can be built, tested, and broken independently without affecting the rest of the repo.

> **Pre-alpha note:** Blood is early pre-alpha (`v0.0.23` at the time this lab was initialized) with no backward compatibility before `1.0`. Cryptography and TLS packages in Blood are unaudited and not for production.

## Prerequisites

- **Blood toolchain** (`v0.0.23+`):
  ```sh
  curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
  export PATH="$HOME/.blood/bin:$PATH"
  blood --version
  ```
- **Native compiler/linker** (for native `blood test`, `blood run`, `blood build`):
  - Linux: **Clang 16+** and **`lld`** (`sudo apt install -y clang lld`), glibc 2.27+, x86-64-v3 or arm64
  - macOS: macOS 15+ Apple Silicon with Xcode Command Line Tools
  - *(Without Clang, `blood check`, `blood lint`, and `blood test --engine vm` still work.)*

## Quickstart

Run the first lab:

```sh
cd 01-hello-world
blood test
blood run
blood run -- Blood
```

## Repository layout

| Path | Description |
| --- | --- |
| [LEARNING_PLAN.md](LEARNING_PLAN.md) | Tickable progressive curriculum covering Blood from basics through concurrency, `pkg/*`, perf, FFI, and Wasm |
| [AGENTS.md](AGENTS.md) | Conventions and workflow rules for AI coding agents working in this lab |
| [01-hello-world/](01-hello-world/README.md) | First standalone Blood program: CLI arg greeting, `std.sys.Stdio`, and `Stdio.Capture` tests |

## Everyday Blood commands

Run inside any lab folder (`cd <lab-folder>`):

```sh
blood test                  # Fast inner loop (auto-syncs disk edits, runs tests)
blood test --engine vm      # Run tests in VM without Clang
blood check                 # Full package type, ownership, and effect check
blood lint                  # Style and idiom checks
blood run -- [ARGS...]      # Build and run the default entry point
blood build -o ./out/app    # Build a standalone native binary
blood guide list            # Offline built-in language & stdlib guides
blood guide std             # Compact typed stdlib reference card
blood update                # Update to the latest Blood release
```

## License

[MIT](LICENSE)
