# Text

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

Text has the type `str`. A plain text is written between double quotes. Inside it, `$name` inserts a variable and `${a + b}` inserts the result of an expression.

Text is stored as UTF-8 bytes, so lengths and positions count bytes, not letters. These functions return a new text and leave the original as it is, except `push`.

**Related lessons:** [Building text](../language/01-basics.md#building-text) ([interactive](https://bloodletter.vibes.dev/#/learn/text)), [Splitting and joining text](../language/04-lists-maps-and-text.md#splitting-and-joining-text) ([interactive](https://bloodletter.vibes.dev/#/learn/splitting))

The examples on this page start with:

```blood
let text = "tea, milk"
```

## `text.len() -> u64`

Returns the length in bytes.

```blood
assert text.len() == 9
```

## `text.is_empty() -> bool`

Returns `true` if there is nothing in the text.

```blood
assert !text.is_empty()
```

## `text.contains(needle: str) -> bool`

Returns `true` if the text contains `needle`.

```blood
assert text.contains("milk")
```

## `text.starts_with(prefix: str) -> bool`

Returns `true` if the text starts with `prefix`.

```blood
assert text.starts_with("tea")
```

## `text.ends_with(suffix: str) -> bool`

Returns `true` if the text ends with `suffix`.

```blood
assert text.ends_with("milk")
```

## `text.find(needle: str) -> u64`

Returns the position where `needle` first appears. Fails if it doesn't appear.

Fails with `NotFound`.

```blood
assert text.find("milk")? == 5
```

## `text.push(x: str)`

Adds another text at the end. This changes the text itself.

```blood
text.push("!")
assert text == "tea, milk!"
```

## `text.trim() -> str`

Removes the spaces and line breaks at both ends.

```blood
assert "  tea ".trim() == "tea"
```

## `text.replace(from: str, to: str) -> str`

Replaces every `from` with `to`.

```blood
assert text.replace("tea", "coffee") == "coffee, milk"
```

## `text.repeat(n: u64) -> str`

Returns the text `n` times in a row.

```blood
assert "ab".repeat(3) == "ababab"
```

## `text.split(sep: str) -> Vec<str>`

Cuts the text at every `sep` and returns the pieces.

```blood
assert text.split(", ") == ["tea", "milk"]
```

## `text.lines() -> Vec<str>`

Returns the lines of the text, without the line breaks.

```blood
assert "one\ntwo".lines() == ["one", "two"]
```

## `std.text.join(parts: Vec<str>, sep: str) -> str`

Combines a list into one text, with `sep` between the pieces.

```blood
let parts: Vec<str> = ["a", "b"]
assert std.text.join(parts, "-") == "a-b"
```

## `text.strip_prefix(prefix: str) -> str`

Returns the text without `prefix`. Fails if the text doesn't start with it.

Fails with `NotFound`.

```blood
assert text.strip_prefix("tea, ")? == "milk"
```

## `text.byte(i: u64) -> u8`

Returns the byte at position `i`. The program stops if there is no such position.

```blood
assert text.byte(0) == 't'
```
