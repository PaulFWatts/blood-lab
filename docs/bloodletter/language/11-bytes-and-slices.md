# Bytes and slices

Working with binary data.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Converting between bytes and text](#converting-between-bytes-and-text) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/bytes-and-text)
- [Slices](#slices) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/slices)
- [Reading binary data](#reading-binary-data) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/reading-data)

---

## Converting between bytes and text

Files and networks deliver bytes, which are numbers from 0 to 255. Their type is `[u8]`. In code, `b"tea"` stands for the bytes of the text `tea`.

A `str` consists of bytes too, in an encoding called UTF-8: 116 is a `t`, for example, and an `é` is two bytes. Not every series of bytes is valid UTF-8, so `std.bytes.to_str(data)` can fail. The other direction, `std.bytes.of_str(text)`, always works.

```blood
test "bytes to text" {
    assert std.bytes.to_str(b"tea")? == "tea"
    assert std.bytes.of_str("tea").len() == 3
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/bytes-and-text) · Blood guide: [Bytes and text](../../blood-guides/bytes.md) · Compiler diagnostics: `unhandled_failure`*

---

## Slices

A slice is a view of a part of a list, so nothing is copied. `data[1..3]` contains the items at the positions 1 and 2. You can leave out one end: `data[1..]` contains everything from position 1, and `data[..2]` the first two items.

A parameter of the type `[u8]`, as in the example, accepts a whole list of bytes or a slice of one.

If a slice goes past the end of the list, the program stops with `bounds_check`. If you aren't sure, compare with `data.len()` first.

```blood
fn sum(data: [u8]) -> u64 {
    let total: u64 = 0
    for b in data { total += b.to_u64() }
    total
}

test "adds the middle two" {
    let data: Vec<u8> = [9, 1, 2, 9]
    assert sum(data[1..3]) == 3
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/slices) · Blood guide: [Bytes and text](../../blood-guides/bytes.md)*

---

## Reading binary data

`std.bytes.Reader` reads numbers from bytes, one after another, and keeps track of the position.

- `r.u8()` reads one byte.
- `r.u16_be()` reads two bytes as one number. The first byte counts 256 times, so the bytes 1 and 0 are 256. This order is called big-endian.

Each call returns an `Option`, which is `.None` if there aren't enough bytes left.

```blood
fn first_number(data: [u8]) -> u64 {
    let r = std.bytes.Reader.new(data)
    let .Some(n) = r.u16_be() else {
        return 0
    }
    n.to_u64()
}

test "reads two bytes as one number" {
    let data: Vec<u8> = [1, 0]
    assert first_number(data) == 256
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/reading-data) · Blood guide: [Bytes and text](../../blood-guides/bytes.md)*
