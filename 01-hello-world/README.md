# 01 — Hello World

The first standalone Blood package in `blood-lab`.

## What this lab demonstrates

- **Minimal package manifest** ([package.blood](package.blood)) with an explicit `entry` point (`hello_world.main`).
- **Pure logic vs. host effects** ([main.blood](main.blood)): `greet(name: str) -> str` is pure, while `say_hello` and `main` declare their exact host requirements via `needs { std.sys.Env, std.sys.Stdio }` and error type via `fails { std.sys.IoError }`.
- **CLI arguments & defaults**: `std.sys.Env.arg(0)` returns `Option<str>` for the **first user argument** (not the executable path), unwrapped with `?? "world"`.
- **Effect substitution in tests** ([main_tests.blood](main_tests.blood)): `provide { std.sys.Stdio.Capture }` captures `stdout` in-process without spawning a subprocess.

## How to run

All commands below assume you are inside `01-hello-world/`:

```sh
cd 01-hello-world
```

### Run tests

```sh
blood test
```

*(Without Clang installed, `blood test --engine vm` still runs the pure `greet` tests; the `Stdio.Capture` test runs on the native engine.)*

### Type-check and lint

```sh
blood check
blood lint
```

### Run the program

Default greeting:

```sh
blood run
# hello, world!
```

Pass a name as the first CLI argument (note the `--` separator before program arguments):

```sh
blood run -- Blood
# hello, Blood!
```

### Build a standalone native binary

```sh
mkdir -p out
blood build -o ./out/hello_world
./out/hello_world
./out/hello_world Blood
```
