# Lists

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

A `Vec<T>` is a list of values of one type that can grow. Write the type when you create one: `let list: Vec<u64> = [3, 1, 2]`. Without the type, `[3, 1, 2]` is an array, which has a fixed length.

Positions start at 0. `list[i]` reads an item, and stops the program if there is no such position.

**Related lessons:** [Lists](../language/04-lists-maps-and-text.md#lists) ([interactive](https://bloodletter.vibes.dev/#/learn/lists)), [List comprehensions](../language/04-lists-maps-and-text.md#list-comprehensions) ([interactive](https://bloodletter.vibes.dev/#/learn/list-building)), [Closures](../language/04-lists-maps-and-text.md#closures) ([interactive](https://bloodletter.vibes.dev/#/learn/closures)), [Sorting](../language/04-lists-maps-and-text.md#sorting) ([interactive](https://bloodletter.vibes.dev/#/learn/sorting)), [Removing items from a list](../language/03-ownership.md#removing-items-from-a-list) ([interactive](https://bloodletter.vibes.dev/#/learn/elements))

The examples on this page start with:

```blood
let list: Vec<u64> = [3, 1, 2]
```

## `list.len() -> u64`

Returns the number of items.

```blood
assert list.len() == 3
```

## `list.is_empty() -> bool`

Returns `true` if there are no items.

```blood
assert !list.is_empty()
```

## `list.push(move x: T)`

Adds an item at the end.

```blood
list.push(9)
assert list == [3, 1, 2, 9]
```

## `list.pop() -> T`

Removes the last item and returns it. Fails if the list is empty.

Fails with `NotFound`.

```blood
assert list.pop()? == 2
assert list == [3, 1]
```

## `list.insert(i: u64, move x: T)`

Puts an item at position `i` and moves the later items up. Fails if `i` is past the end.

Fails with `NotFound`.

```blood
list.insert(0, 7)?
assert list == [7, 3, 1, 2]
```

## `list.remove(i: u64) -> T`

Removes the item at position `i` and returns it. The later items move down. Fails if there is no such position.

Fails with `NotFound`.

```blood
assert list.remove(0)? == 3
assert list == [1, 2]
```

## `list.clear()`

Removes all items.

```blood
list.clear()
assert list.is_empty()
```

## `list.get_view(i: u64) -> Option<view T>`

Returns a view of the item at position `i`, or `.None` if there is no such position.

```blood
assert list.get_view(9) is .None
```

## `list.get(i: u64) -> T`

Returns a copy of the item at position `i`. Fails if there is no such position.

Fails with `NotFound`.

```blood
assert list.get(0)? == 3
```

## `list.set(i: u64, move x: T)`

Replaces the item at position `i`. Fails if there is no such position.

Fails with `NotFound`.

```blood
list.set(0, 8)?
assert list == [8, 1, 2]
```

## `list.contains(x: T) -> bool`

Returns `true` if an item equals `x`.

```blood
assert list.contains(2)
```

## `list.index_of(x: T) -> u64`

Returns the position of the first item that equals `x`. Fails if there is none.

Fails with `NotFound`.

```blood
assert list.index_of(2)? == 2
```

## `list.sort()`

Sorts the items from low to high.

```blood
list.sort()
assert list == [1, 2, 3]
```

## `list.sort_by(cmp: |T, T| -> Ordering)`

Sorts the items with a closure that compares two of them.

```blood
list.sort_by { a, b => b.cmp(a) }
assert list == [3, 2, 1]
```

## `list.reverse()`

Reverses the order of the items.

```blood
list.reverse()
assert list == [2, 1, 3]
```

## `list.any(pred: |T| -> bool) -> bool`

Returns `true` if the closure is true for at least one item.

```blood
assert list.any { n => n > 2 }
```

## `list.all(pred: |T| -> bool) -> bool`

Returns `true` if the closure is true for every item.

```blood
assert list.all { n => n > 0 }
```

## `list.find(pred: |T| -> bool) -> Option<T>`

Returns a copy of the first item for which the closure is true, or `.None`.

```blood
assert list.find { n => n < 3 } == .Some(1)
```

## `list.filter(keep: (T) -> bool) -> Vec<T>`

Returns a new list with the items for which the closure is true.

```blood
let large = list.filter { n => n > 1 }
assert large == [3, 2]
```

## `list.retain(keep: |T| -> bool)`

Keeps only the items for which the closure is true. This changes the list itself.

```blood
list.retain { n => n > 1 }
assert list == [3, 2]
```

## `list.append_cloned(more: Vec<T>)`

Adds a copy of every item of another list at the end.

```blood
let more: Vec<u64> = [4, 5]
list.append_cloned(more)
assert list == [3, 1, 2, 4, 5]
```

## `list.slice(from: u64, to: u64) -> Vec<T>`

Returns a new list with the items from position `from` up to, but not including, `to`.

```blood
assert list.slice(1, 3) == [1, 2]
```

## `list.truncate(len: u64)`

Keeps the first `len` items and removes the rest.

```blood
list.truncate(1)
assert list == [3]
```
