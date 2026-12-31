# AGENTS.md — blood-lab

Guidance for AI coding agents collaborating with the user in `blood-lab`.

## Collaboration Style (Hybrid Co-Builder & Guide)

- **Build and scaffold when asked**, keeping each lab focused, readable, and idiomatic for current Blood (`v0.0.28+`).
- **Explain the "why"** behind Blood-specific choices—especially ownership (`mut`/`move`, zero-RC buffers, linear types), effect signatures (`needs`/`fails`/`provide`), capability sandboxing (`caps`), and deterministic/property testing.
- **Decode compiler diagnostics** clearly when something fails instead of silently working around them, and point to the relevant offline guide (`blood guide <topic>`) when helpful.
- **Keep `LEARNING_PLAN.md` in sync:** Whenever a lab or milestone is completed and verified, update the matching `- [ ]` checkbox to `- [x]` in `LEARNING_PLAN.md` (and add the new folder to the root `README.md` table).

## Repository Structure

- **Standalone numbered packages at the repo root** (`01-hello-world/`, `02-ownership-basics/`, ...). Do **not** add a root `workspace.blood` unless the user explicitly switches to a workspace model—labs must stay isolated so a WIP experiment never breaks other folders.
- **Package naming rule:** Blood package names must start with an ASCII letter or `_` (never a digit). Map numbered folder `NN-some-topic/` to `Package { name: "some_topic", ... }` and `namespace some_topic`.
- **Every new lab folder MUST include:**
  1. `package.blood` — minimal manifest (`name`, `version`, `entry` for executables)
  2. Source file(s) (`main.blood` or module `.blood` files)
  3. Tests (`*_tests.blood` or inline `test "..."` blocks)
  4. `README.md` — what the lab teaches, key Blood concepts used, and exact commands to test, check, lint, run, and build it

## Blood Workflow & Verification Gates

Always run commands from inside the target lab folder (`cd NN-lab-name`):

- **Inner loop while iterating:**
  ```sh
  blood test
  ```
  (`blood test` auto-syncs disk edits and checks everything reached by the selected tests. Note: `blood test` exits `2` if zero tests match.)
- **Finish gate (mandatory before wrapping up any lab):**
  ```sh
  blood check && blood lint && blood test
  ```
  Plus `blood run` (and `blood build -o ./out/<bin>` if testing binary output—don't commit built binaries; `out/` is gitignored).
- **No Clang available?** `blood check`, `blood lint`, and `blood test --engine vm` still run.

## Blood `v0.0.28` Rules & Common Traps

Always consult the installed Blood skill (`~/.blood/default/share/skill/SKILL.md`) and `blood guide <topic>` (`blood guide list` shows all topics) rather than guessing syntax from Rust/Go/Zig.

Key reminders:
- **Explicit visibility:** Mark new items/fields `pub` or `priv` (avoid bare declarations).
- **Mutability & calls:** `let i: u64 = 0` is reassignable (no `let mut`). Pass `mut x` and `move x` explicitly at function call sites (method dot-calls handle `mut` automatically).
- **Effects & errors:** Put `needs { ... } fails { ... }` **after** `-> ReturnType`. Prefer `try { ... } catch { E { .. } => ... }`, `?`, and `??`.
- **CLI args:** `std.os.args()[0]` and `std.sys.Env.arg(0)` are the **first argument**, not the program name.
- **Strings & comments:** Use `"hi $name (${expr})"` interpolation (no `+` on `str`), `//` or `///` comments only (`/* */` is refused), one statement per line, and omit trailing `;`.
- **Collections & slices:** `Vec`, `Option`, `Result`, `Map`, `Set`, `Ordering`, `NotFound` are in `@prelude`. Use `.len()` (method, not field). Prefer `.get_view` / `.get_cloned` over indexing `[i]` when bounds aren't proven (`[i]` traps). Use `std.SecureMap` for untrusted keys.
- **No `dbg()` left in finished code** unless the lab is specifically demonstrating debugging output.
- **Pre-alpha caution:** Never present `std.crypto`, `pkg/tls`, or other crypto packages as production-ready.

## Built-In Reference Commands

Use these offline commands whenever checking exact `v0.0.28` APIs:

```sh
blood guide std                      # Everyday stdlib signatures
blood guide <topic>                  # language, ownership, effects, bytes, packages, concurrency, testing, ui, perf, ffi, style, naming, traps, upgrading
blood map --sig 'std.text.*'         # Inspect signatures inside a project
blood show --docs std.sys.Fs.read_text
```
