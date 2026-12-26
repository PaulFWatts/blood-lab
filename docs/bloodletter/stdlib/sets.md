# Sets

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

A `Set<T>` stores values without duplicates. The type must support `==` and hashing, as `str` and the whole-number types do.

**Related lessons:** [Sets](../language/12-standard-library.md#sets) ([interactive](https://bloodletter.vibes.dev/#/learn/sets))

The examples on this page start with:

```blood
let seen: Set<str> = Set.new()
seen.insert("tea")
```

## `Set.new() -> Set<T>`

Creates an empty set. Write its type, as in the first line above.

```blood
let empty: Set<u64> = Set.new()
assert empty.is_empty()
```

## `seen.insert(move x: T) -> bool`

Adds a value. Returns `true` if it is new, and `false` if it was there already.

```blood
assert seen.insert("milk")
assert !seen.insert("tea")
```

## `seen.contains(x: T) -> bool`

Returns `true` if the value is in the set.

```blood
assert seen.contains("tea")
```

## `seen.remove(x: T) -> bool`

Removes a value. Returns `true` if it was in the set.

```blood
assert seen.remove("tea")
```

## `seen.len() -> u64`

Returns the number of values.

```blood
assert seen.len() == 1
```
