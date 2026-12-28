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
| [LEARNING_PLAN.md](LEARNING_PLAN.md) | Tickable progressive curriculum combining [Bloodletter](https://bloodletter.vibes.dev/) lessons with local `blood-lab` projects |
| [docs/](docs/README.md) | Offline reference documentation: full [Bloodletter Manual](docs/bloodletter/README.md) (63 lessons, 12 stdlib pages, programs & editors) + all 15 [Blood Official Guides](docs/blood-guides/README.md) |
| [AGENTS.md](AGENTS.md) | Conventions and workflow rules for AI coding agents working in this lab |
| [01-hello-world/](01-hello-world/README.md) | First standalone Blood program: CLI arg greeting, `std.sys.Stdio`, and `Stdio.Capture` tests |
| [02-wasm-hello-gui/](02-wasm-hello-gui/README.md) | Modern browser GUI powered by Blood compiled to WebAssembly (`wasm32-unknown-unknown`, `@export`, `std.hot`, `std.json`) |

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

## Acknowledgements & Licenses

- This repository's own lab code and notes are licensed under the [MIT License](LICENSE).
- **[Bloodletter](https://bloodletter.vibes.dev/)** ([aewing/bloodletter](https://github.com/aewing/bloodletter)): Offline manual, 63 lesson reference chapters, and standard library reference in [docs/bloodletter/](docs/bloodletter/README.md) are adapted from Bloodletter — Copyright (c) 2026 Bloodletter contributors, [MIT License](docs/bloodletter/LICENSE).
- **[Blood](https://github.com/anomalyco/blood)** ([blood-lang.org](https://blood-lang.org/)): Official built-in `blood guide` documentation in [docs/blood-guides/](docs/blood-guides/README.md) is exported from Blood `v0.0.23` — Copyright (c) 2026 Anomaly, [MIT License](docs/blood-guides/LICENSE).
