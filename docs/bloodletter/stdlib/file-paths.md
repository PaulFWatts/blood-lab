# File paths

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

These functions work on the text of a path. They don't look at real files.

**Related lessons:** [File paths](../language/12-standard-library.md#file-paths) ([interactive](https://bloodletter.vibes.dev/#/learn/paths))

The examples on this page start with:

```blood
let path = "photos/2028/cat.png"
```

## `std.path.join(base: str, child: str) -> str`

Combines a folder and a name into one path.

```blood
assert std.path.join("photos", "cat.png") == "photos/cat.png"
```

## `std.path.file_name(p: str) -> str`

Returns the last part of a path. Fails if there is none.

Fails with `NotFound`.

```blood
assert std.path.file_name(path)? == "cat.png"
```

## `std.path.parent(p: str) -> str`

Returns the path of the folder above. Fails if there is none.

Fails with `NotFound`.

```blood
assert std.path.parent(path)? == "photos/2028"
```

## `std.path.extension(p: str) -> str`

Returns the part after the last dot of the file name. Fails if there is none.

Fails with `NotFound`.

```blood
assert std.path.extension(path)? == "png"
```

## `std.path.normalize(p: str) -> str`

Works out every `..` and removes what isn't needed, such as double slashes.

```blood
assert std.path.normalize("photos/../notes") == "notes"
```
