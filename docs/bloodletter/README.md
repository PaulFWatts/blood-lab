# Bloodletter Manual & Course Reference

Offline Markdown mirror of the [Bloodletter](https://bloodletter.vibes.dev/) manual and all 63 lesson reference chapters (targeting Blood `v0.0.26`).

> **Attribution & License:** All content in this directory is from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `924db0f`, 2026-12-30), created by the Bloodletter contributors and distributed under the [MIT License](./LICENSE). Bloodletter is an independent, free, open-source course and is not affiliated with Anomaly (the makers of Blood). Interactive compiler-checked exercises and spaced-repetition review are available on [bloodletter.vibes.dev](https://bloodletter.vibes.dev/) or the [Bloodletter Linux desktop app](https://github.com/aewing/bloodletter/releases/latest).

## Language (12 chapters · 63 lessons)

| # | Chapter | Lessons | Topics | Interactive |
| --- | --- | --- | --- | --- |
| 01 | [Basics](language/01-basics.md) | 6 | Functions, numbers, conditions, loops and text. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/functions) |
| 02 | [Structs and enums](language/02-structs-and-enums.md) | 7 | Your own types, matching and optional values. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/structs) |
| 03 | [Ownership](language/03-ownership.md) | 10 | How values are borrowed, changed, moved and copied. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/borrow) |
| 04 | [Lists, maps and text](language/04-lists-maps-and-text.md) | 6 | Storing, finding, sorting and transforming data. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/lists) |
| 05 | [Handling failures](language/05-handling-failures.md) | 5 | Declaring failures, passing them on and handling them. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/failing) |
| 06 | [Services](language/06-services.md) | 3 | Using files, the clock and the network, and replacing them in tests. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/needs) |
| 07 | [Programs and packages](language/07-programs-and-packages.md) | 6 | Starting a program, and dividing its code into namespaces and packages. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/main) |
| 08 | [Generics and traits](language/08-generics-and-traits.md) | 3 | Functions that work with many types. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/generic-functions) |
| 09 | [Tests and contracts](language/09-tests-and-contracts.md) | 3 | Tests, preconditions and memory limits. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/tests) |
| 10 | [Concurrency](language/10-concurrency.md) | 3 | Running tasks at the same time. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/side-by-side) |
| 11 | [Bytes and slices](language/11-bytes-and-slices.md) | 3 | Working with binary data. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/bytes-and-text) |
| 12 | [Standard library](language/12-standard-library.md) | 8 | Parsing, sets, files, paths, dates and JSON. | [bloodletter.vibes.dev](https://bloodletter.vibes.dev/#/learn/parsing) |

## Standard Library Reference (12 pages)

All function signatures below were verified directly against `blood show --sig` on Blood `v0.0.26` (see [docs/blood-guides/std.md](../blood-guides/std.md) for the `v0.0.28` stdlib signature card).

| Page | Covered Functions |
| --- | --- |
| [Text](stdlib/text.md) | 15 entries |
| [Lists](stdlib/lists.md) | 23 entries |
| [Maps](stdlib/maps.md) | 11 entries |
| [Sets](stdlib/sets.md) | 5 entries |
| [Options](stdlib/options.md) | 4 entries |
| [Numbers](stdlib/numbers.md) | 5 entries |
| [Bytes](stdlib/bytes.md) | 9 entries |
| [Files and the system](stdlib/files.md) | 9 entries |
| [File paths](stdlib/file-paths.md) | 5 entries |
| [Dates and durations](stdlib/time.md) | 8 entries |
| [JSON](stdlib/json.md) | 7 entries |
| [Tasks](stdlib/tasks.md) | 4 entries |

## Your Own Programs & Tooling

- [Making a program](programs.md) — `blood run`, packages, workspaces, third-party packages, and capabilities
- [Editors](editors.md) — IDE & editor extensions (VS Code, Cursor/Open VSX, JetBrains, Zed, Neovim, Emacs, Sublime, LSP)

## Blood's Own Guides

Bloodletter also surfaces Blood's official built-in reference guides. Those are stored separately with attribution to Anomaly in [docs/blood-guides/](../blood-guides/README.md).
