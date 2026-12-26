# Lists, maps and text

Storing, finding, sorting and transforming data.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Lists](#lists) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/lists)
- [List comprehensions](#list-comprehensions) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/list-building)
- [Closures](#closures) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/closures)
- [Sorting](#sorting) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/sorting)
- [Maps](#maps) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/maps)
- [Splitting and joining text](#splitting-and-joining-text) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/splitting)

---

## Lists

`Vec<str>` is a list of texts, and `Vec<u64>` is a list of numbers. Write the type when you create one with `let`: `let queue: Vec<str> = ["Ada"]`. Without the type you get an array, which has a fixed length.

`queue.push("Bo")` adds an item at the end, and `queue.len()` is the number of items. Positions start at 0, so `queue[1]` is the second item.

If a position doesn't exist, the program stops. For `queue[5]`, the message is `bounds_check: index 5 out of bounds for len 2`. If you aren't sure, use `queue.get_view(5)`. It returns an `Option`, which is `.None` in this case.

```blood
test "reads a list safely" {
    let queue: Vec<str> = ["Ada"]
    queue.push("Bo")
    assert queue[1] == "Bo"
    assert queue.get_view(5) is .None
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/lists)*

---

## List comprehensions

A list comprehension creates a new list from another one. `[n * 2 for n in numbers]` calculates `n * 2` for each item of `numbers`.

With an `if` at the end, it only uses the items for which the condition is true. In the example, `large` contains the numbers above 3.

`numbers` itself doesn't change.

```blood
test "doubles and filters" {
    let numbers: Vec<u64> = [1, 4, 6]
    let doubled = [n * 2 for n in numbers]
    let large = [n for n in numbers if n > 3]
    assert doubled == [2, 8, 12]
    assert large == [4, 6]
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/list-building)*

---

## Closures

A closure is a small function without a name that you write directly in a call. In `words.any { w => w.len() > limit }`, `w` is its parameter, and the code after `=>` is its result. It can also use variables from the code around it, here `limit`.

`any` returns `true` if the result is `true` for at least one item. `all` returns `true` if it is `true` for every item.

Your own functions can take closures too. A parameter `f: u64 -> u64` is a function that takes a `u64` and returns one. If there are other parameters, the closure comes after the parentheses: `twice(4) { x => x + 3 }`.

To store a closure in a variable, write its type: `let add: fn(u64) -> u64 = { x => x + 1 }`. That only works if it doesn't use variables from the code around it.

```blood
test "looks for a long word" {
    let limit: u64 = 5
    let words = ["tea", "coffee"]
    assert words.any { w => w.len() > limit }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/closures) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `second_class_closure`*

---

## Sorting

`ages.sort()` sorts numbers from low to high, and texts by the alphabet, with all capital letters before the small ones. It changes the list itself and returns nothing.

For another order there is `sort_by`. It takes a closure with two items, `a` and `b`, that says which one comes first:

- `{ a, b => a.cmp(b) }` sorts from low to high.
- `{ a, b => b.cmp(a) }` sorts from high to low.

If the items are structs with a field `age`, write `a.age.cmp(b.age)`.

```blood
test "sorts up and down" {
    let ages: Vec<u64> = [30, 4, 12]
    ages.sort()
    assert ages == [4, 12, 30]
    ages.sort_by { a, b => b.cmp(a) }
    assert ages == [30, 12, 4]
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/sorting)*

---

## Maps

A map stores values under keys. In a `Map<str, u64>`, each key is a text and each value is a number. `Map.new()` creates an empty map.

- `prices.insert("tea", 3)` stores 3 under the key `"tea"`. It replaces the old value if there is one.
- `prices.lookup("tea")` returns a copy of the value as an `Option`. It is `.None` if the key isn't in the map.
- `prices.get_view("tea")` does the same with a view instead of a copy.

```blood
test "stores and finds a price" {
    let prices: Map<str, u64> = Map.new()
    prices.insert("tea", 3)
    assert prices.lookup("tea") == .Some(3)
    assert prices.lookup("milk") is .None
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/maps) · Compiler diagnostics: `type_mismatch`*

---

## Splitting and joining text

`"Ada, Bo".split(",")` cuts a text at every comma and returns a list of the pieces. The comma is gone, but the space after it isn't: the second piece is `" Bo"`.

`trim()` removes spaces, tabs and line breaks from both ends of a text.

If there is nothing between two commas, that piece is an empty text. `"a,,b".split(",")` has three pieces. You can find the empty ones with `piece.is_empty()`.

`std.text.join(parts, " &")` goes the other way. It makes one text from a list, and puts ` &` between the pieces. The space after the `&` in the example comes from the piece `" Bo"`.

The original text never changes.

```blood
test "splits, trims and joins" {
    let parts = "Ada, Bo".split(",")
    assert parts.len() == 2
    assert parts[1].trim() == "Bo"
    let line = std.text.join(parts, " &")
    assert line == "Ada & Bo"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/splitting)*
