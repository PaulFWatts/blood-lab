# Bytes

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

`[u8]` is a view of a row of bytes, and `Vec<u8>` is a list of bytes that you own. `b"tea"` writes bytes as text.

Use `std.bytes.Bytes` to build data piece by piece, and `std.bytes.Reader` to read it piece by piece. The reader returns `.None` if there aren't enough bytes left.

**Related lessons:** [Converting between bytes and text](../language/11-bytes-and-slices.md#converting-between-bytes-and-text) ([interactive](https://bloodletter.vibes.dev/#/learn/bytes-and-text)), [Slices](../language/11-bytes-and-slices.md#slices) ([interactive](https://bloodletter.vibes.dev/#/learn/slices)), [Reading binary data](../language/11-bytes-and-slices.md#reading-binary-data) ([interactive](https://bloodletter.vibes.dev/#/learn/reading-data))

The examples on this page start with:

```blood
let data = b"\x01\x02tea"
let reader = std.bytes.Reader.new(data)
let buffer = std.bytes.Bytes.new()
```

## `std.bytes.to_str(bytes: [u8]) -> str`

Converts bytes to text. Fails if they aren't valid UTF-8.

Fails with `std.Malformed`.

```blood
assert std.bytes.to_str(b"tea")? == "tea"
```

## `std.bytes.of_str(s: str) -> Vec<u8>`

Returns the bytes of a text.

```blood
assert std.bytes.of_str("tea").len() == 3
```

## `reader.u8() -> Option<u8>`

Reads one byte.

```blood
assert reader.u8() == .Some(1)
```

## `reader.u16_be() -> Option<u16>`

Reads two bytes as one number, with the high byte first. `u16_le` reads the low byte first, and `u32_be` and `u32_le` read four bytes.

```blood
assert reader.u16_be() == .Some(258)
```

## `reader.take(n: u64) -> Option<[u8]>`

Reads the next `n` bytes and returns a view of them.

```blood
assert reader.take(2) is .Some(_)
```

## `reader.remaining() -> u64`

Returns how many bytes are left.

```blood
assert reader.remaining() == 5
```

## `buffer.push_byte(x: u8)`

Adds one byte at the end.

```blood
buffer.push_byte(65)
assert buffer.to_str()? == "A"
```

## `buffer.push_str(s: str)`

Adds the bytes of a text at the end.

```blood
buffer.push_str("tea")
assert buffer.len() == 3
```

## `buffer.to_str() -> str`

Returns the contents as text. Fails if they aren't valid UTF-8.

Fails with `std.Malformed`.

```blood
assert buffer.to_str()? == ""
```
