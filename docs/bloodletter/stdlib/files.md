# Files and the system

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

These functions use services, so a function that calls them has to list the service under `needs`. In a program, `main` lists the services that it needs, such as `needs { std.sys.Fs }`, and gets the real ones.

The examples use replacements that exist only in memory: `provide { std.sys.MemFs, std.sys.Stdio.Capture, std.sys.Env.Test } { .. }`. Tests can do the same, and then never touch real files.

**Related lessons:** [Reading and writing files](../language/12-standard-library.md#reading-and-writing-files) ([interactive](https://bloodletter.vibes.dev/#/learn/files)), [Using services](../language/06-services.md#using-services) ([interactive](https://bloodletter.vibes.dev/#/learn/needs)), [Providing a layer](../language/06-services.md#providing-a-layer) ([interactive](https://bloodletter.vibes.dev/#/learn/providing)), [The main function](../language/07-programs-and-packages.md#the-main-function) ([interactive](https://bloodletter.vibes.dev/#/learn/main)), [Command-line arguments](../language/07-programs-and-packages.md#command-line-arguments) ([interactive](https://bloodletter.vibes.dev/#/learn/arguments))

*Examples on this page run inside `provide { std.sys.MemFs, std.sys.Stdio.Capture, std.sys.Env.Test } { ... }`.*

The examples on this page start with:

```blood
std.sys.write_text("/list.txt", "tea")?
```

## `std.sys.Fs.read_text(path: str) -> str`

Reads a file as text. Fails if the file can't be read or isn't valid text.

Needs `std.sys.Fs`.

Fails with `std.sys.IoError`, `std.Malformed`.

```blood
assert std.sys.Fs.read_text("/list.txt")? == "tea"
```

## `std.sys.write_text(path: str, text: str)`

Writes text to a file. Creates the file, or replaces what is in it.

Needs `std.sys.Fs`.

Fails with `std.sys.IoError`.

```blood
std.sys.write_text("/list.txt", "milk")?
assert std.sys.Fs.read_text("/list.txt")? == "milk"
```

## `std.sys.Fs.exists(path: str) -> bool`

Returns `true` if there is a file or folder at the path.

Needs `std.sys.Fs`.

Fails with `std.sys.IoError`.

```blood
assert std.sys.Fs.exists("/list.txt")?
```

## `std.sys.Fs.list(dir: str) -> Vec<DirEntry>`

Returns the files and folders in a folder. Each one has a `name`.

Needs `std.sys.Fs`.

Fails with `std.sys.IoError`.

```blood
let found = std.sys.Fs.list("/")?
assert found[0].name == "list.txt"
```

## `std.sys.Fs.make_dir_all(path: str)`

Creates a folder, and the folders above it if they are missing.

Needs `std.sys.Fs`.

Fails with `std.sys.IoError`.

```blood
std.sys.Fs.make_dir_all("/notes/2028")?
assert std.sys.Fs.exists("/notes/2028")?
```

## `std.sys.Stdio.write_out(bytes: [u8])`

Writes text or bytes to standard output. Add `\n` to end the line.

Needs `std.sys.Stdio`.

Fails with `std.sys.IoError`.

```blood
std.sys.Stdio.write_out("Hello\n")?
```

## `std.sys.Stdio.eprintln(s: str)`

Writes a line to standard error, where programs report problems.

Needs `std.sys.Stdio`.

```blood
std.sys.Stdio.eprintln("The file is missing.")
```

## `std.os.args() -> Vec<str>`

Returns the arguments that the program was started with.

Needs `std.sys.Env`.

```blood
assert std.os.args().is_empty()
```

## `std.sys.Env.var(name: str) -> Option<str>`

Returns the value of an environment variable, or `.None` if it isn't set.

Needs `std.sys.Env`.

```blood
assert std.sys.Env.var("HOME") is .None
```
