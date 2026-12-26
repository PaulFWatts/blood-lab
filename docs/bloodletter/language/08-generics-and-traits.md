# Generics and traits

Functions that work with many types.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Generic functions](#generic-functions) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/generic-functions)
- [Trait bounds](#trait-bounds) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/bounds)
- [Traits](#traits) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/traits)

---

## Generic functions

A generic function works with more than one type. `<T>` after the name declares `T`, which stands for a type, and you can use it wherever you would write a type. `count` in the example counts the items of any list.

The compiler works out what `T` is at each call. In the first call it is `u64`, and in the second `str`.

Inside the function, you can only do things that work for every type, such as storing or returning a `T`. (For both, its parameter needs `move`, as with any other type.) `==` isn't possible, because some types can't be compared. The next lesson explains how to allow it.

```blood
fn count<T>(xs: Vec<T>) -> u64 { xs.len() }

test "counts any list" {
    let ages: Vec<u64> = [30, 4, 12]
    assert count(ages) == 3
    let names: Vec<str> = ["Ada", "Bo"]
    assert count(names) == 2
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/generic-functions) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `type_mismatch`*

---

## Trait bounds

Not all types have an order, so a function for any type `T` can't use `<`. The compiler reports `trait_impl`.

With `<T: Ord>`, as in the example, the function only accepts types that have an order, and can use `<`. This is called a bound. Numbers and texts have an order. For your own type, add `@derive(Eq, Ord)`.

These are the most common bounds:

- `Eq`: you can use `==` and `!=`.
- `Ord`: you can use `<` and `>`, and sort a list of them.
- `Show`: you can insert the value in a text.

If you need two of them, write `<T: Eq + Show>`.

```blood
fn in_order<T: Ord>(a: T, b: T) -> bool { a < b }

test "compares numbers and text" {
    assert in_order(3u64, 4u64)
    assert !in_order("tea", "coffee")
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/bounds) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `trait_impl`*

---

## Traits

A trait is a list of functions that a type can have. The trait `Area` in the example has one function, `area`. `Self` stands for the type that has it.

`impl Area for Square` contains the code of `area` for a `Square`. A circle would get its own `impl`, with another calculation.

`paint` has the bound `<T: Area>`, so it accepts every type that has the trait, and can call `thing.area()`. For other types, the compiler reports `trait_impl` and names the `impl` that is missing.

```blood
trait Area { fn area(s: Self) -> u64 }

struct Square { side: u64 }

impl Area for Square {
    fn area(s: Square) -> u64 {
        s.side * s.side
    }
}

fn paint<T: Area>(thing: T) -> u64 {
    thing.area() * 2
}

test "needs 2 tins for each unit" {
    assert paint(Square { side: 3 }) == 18
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/traits) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `trait_impl`*
