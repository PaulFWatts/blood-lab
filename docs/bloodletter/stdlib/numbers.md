# Numbers

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

The whole-number types are `u8`, `u16`, `u32` and `u64`, which can't be negative, and `i8`, `i16`, `i32` and `i64`, which can. `f32` and `f64` hold decimals.

`n.to_u64()` converts a number to a `u64`, and the other types have the same kind of method. If a result doesn't fit in its type, the program stops with `integer_overflow`.

**Related lessons:** [Number types and conversion](../language/01-basics.md#number-types-and-conversion) ([interactive](https://bloodletter.vibes.dev/#/learn/numbers)), [Integer overflow](../language/01-basics.md#integer-overflow) ([interactive](https://bloodletter.vibes.dev/#/learn/overflow)), [Converting text to numbers](../language/12-standard-library.md#converting-text-to-numbers) ([interactive](https://bloodletter.vibes.dev/#/learn/parsing))

## `std.num.parse_u64(s: str) -> u64`

Converts a text to a `u64`. Fails if the text isn't a number, or if the number is too large. The other types have their own functions, such as `parse_i64`.

Fails with `std.Malformed`, `std.Overflow`.

```blood
assert std.num.parse_u64("42")? == 42
```

## `std.num.parse_f64(s: str) -> f64`

Converts a text to an `f64`. Fails if the text isn't a number.

Fails with `std.Malformed`.

```blood
assert std.num.parse_f64("1.5")? == 1.5
```

## `std.num.min(move a: T, move b: T) -> T`

Returns the smaller of two values.

```blood
assert std.num.min(3u64, 8u64) == 3
```

## `std.num.max(move a: T, move b: T) -> T`

Returns the larger of two values.

```blood
assert std.num.max(3u64, 8u64) == 8
```

## `std.num.clamp(move x: T, move lo: T, move hi: T) -> T`

Returns `x`, or the nearest limit if `x` is outside `lo` and `hi`.

```blood
assert std.num.clamp(12u64, 0u64, 10u64) == 10
```
