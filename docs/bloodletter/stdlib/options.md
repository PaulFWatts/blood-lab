# Options

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

An `Option<T>` is either `.Some(value)` or `.None`. Functions return one when there may be no answer.

Most code doesn't need the functions below. Use `x ?? fallback`, `if x is .Some(v)` or `let .Some(v) = x else { .. }`.

**Related lessons:** [Optional values](../language/02-structs-and-enums.md#optional-values) ([interactive](https://bloodletter.vibes.dev/#/learn/options)), [Fallback values](../language/05-handling-failures.md#fallback-values) ([interactive](https://bloodletter.vibes.dev/#/learn/fallbacks))

The examples on this page start with:

```blood
let seat: Option<u64> = .Some(4)
```

## `seat.is_some() -> bool`

Returns `true` if there is a value.

```blood
assert seat.is_some()
```

## `seat.is_none() -> bool`

Returns `true` if there is no value.

```blood
assert !seat.is_none()
```

## `seat.unwrap_or(move fallback: T) -> T`

Returns the value, or `fallback` if there is none. `??` does the same.

```blood
assert seat.unwrap_or(0) == 4
```

## `seat.map(f: |move T| -> U) -> Option<U>`

Changes the value with a closure, if there is one.

```blood
assert seat.map { move n => n * 2 } == .Some(8)
```
