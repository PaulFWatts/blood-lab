# Maps

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

A `Map<K, V>` stores values of type `V` by keys of type `K`. Each key appears once. The key type must support `==` and hashing, as `str` and the whole-number types do.

**Related lessons:** [Maps](../language/04-lists-maps-and-text.md#maps) ([interactive](https://bloodletter.vibes.dev/#/learn/maps))

The examples on this page start with:

```blood
let ages: Map<str, u64> = Map.new()
ages.insert("Ada", 36)
```

## `Map.new() -> Map<K, V>`

Creates an empty map. Write its type, as in the first line above.

```blood
let empty: Map<str, u64> = Map.new()
assert empty.is_empty()
```

## `ages.insert(move k: K, move v: V)`

Stores a value for a key. If the key is there already, the new value replaces the old one.

```blood
ages.insert("Bo", 9)
assert ages.len() == 2
```

## `ages.lookup(k: K) -> Option<V>`

Returns a copy of the value for a key, or `.None`.

```blood
assert ages.lookup("Ada") == .Some(36)
assert ages.lookup("Cam") is .None
```

## `ages.get_view(k: K) -> Option<view V>`

Returns a view of the value for a key, or `.None`. Use it for large values, because it doesn't copy them.

```blood
assert ages.get_view("Ada") is .Some(_)
```

## `ages.get(k: K) -> V`

Returns a copy of the value for a key. Fails if the key isn't there.

Fails with `NotFound`.

```blood
assert ages.get("Ada")? == 36
```

## `ages.contains(k: K) -> bool`

Returns `true` if the key is in the map.

```blood
assert ages.contains("Ada")
```

## `ages.remove(k: K) -> Option<V>`

Removes a key and returns its value, or `.None` if it wasn't there.

```blood
assert ages.remove("Ada") == .Some(36)
assert ages.is_empty()
```

## `ages.len() -> u64`

Returns the number of keys.

```blood
assert ages.len() == 1
```

## `ages.keys() -> Vec<K>`

Returns a list with a copy of every key.

```blood
assert ages.keys() == ["Ada"]
```

## `ages.values() -> Vec<V>`

Returns a list with a copy of every value.

```blood
assert ages.values() == [36]
```

## `ages.for_each(f: |K, V| -> ())`

Calls a closure with each key and its value.

```blood
let sum: u64 = 0
ages.for_each { _name, age => sum += age }
assert sum == 36
```
