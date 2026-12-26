# JSON

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

There are two ways to read JSON. If you know its shape, put `@derive(std.Json)` above a struct and decode the whole text into it. If you need only a few values, move to them with a cursor.

Everything that reads JSON fails with `std.json.Bad` if the text isn't valid JSON or doesn't have the expected shape.

**Related lessons:** [Converting structs to and from JSON](../language/12-standard-library.md#converting-structs-to-and-from-json) ([interactive](https://bloodletter.vibes.dev/#/learn/json)), [Reading part of a JSON document](../language/12-standard-library.md#reading-part-of-a-json-document) ([interactive](https://bloodletter.vibes.dev/#/learn/json-parts))

The examples on this page start with:

```blood
let start = std.json.Cursor.new(b"{\"name\":\"Rex\",\"ages\":[4]}")
```

## `std.json.encode(x: T) -> str`

Returns a value as JSON. Its type needs `@derive(std.Json)`.

```blood
assert std.json.encode("tea") == "\"tea\""
```

## `std.json.decode<T>(text: str) -> T`

Creates a value of type `T` from JSON. Name the type in the call.

Fails with `std.json.Bad`.

```blood
assert std.json.decode<u64>("42")? == 42
```

## `std.json.Cursor.new(src: [u8]) -> std.json.Cursor`

Creates a cursor at the outermost value of a JSON document, which it takes as bytes.

```blood
let cursor = std.json.Cursor.new(b"true")
assert cursor.as_bool()?
```

## `start.field(key: str) -> std.json.Cursor`

Moves to a field of an object. Fails if the field is missing.

Fails with `std.json.Bad`.

```blood
assert start.field("name")?.as_str()? == "Rex"
```

## `start.index(i: u64) -> std.json.Cursor`

Moves to an item of an array.

Fails with `std.json.Bad`.

```blood
assert start.field("ages")?.index(0)?.as_u64()? == 4
```

## `start.as_str() -> str`

Returns the value as text. `as_u64`, `as_i64`, `as_f64` and `as_bool` do the same for other types.

Fails with `std.json.Bad`.

```blood
assert start.field("name")?.as_str()? == "Rex"
```

## `start.u64_or(key: str, fallback: u64) -> u64`

Reads a number field, or returns `fallback` if the field is missing. `str_or` and `bool_or` do the same for other types.

Fails with `std.json.Bad`.

```blood
assert start.u64_or("port", 80)? == 80
```
