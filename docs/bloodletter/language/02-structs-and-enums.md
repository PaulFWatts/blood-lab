# Structs and enums

Your own types, matching and optional values.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Structs](#structs) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/structs)
- [Methods](#methods) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/methods)
- [Enums](#enums) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/enums)
- [Matching on enums](#matching-on-enums) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/match)
- [Optional values](#optional-values) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/options)
- [Derived traits](#derived-traits) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/derive)
- [Refinement types](#refinement-types) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/limits)

---

## Structs

A struct groups values that belong together. `Line` in the example is one line of an order. It has two fields: the item, and the quantity `qty`.

To create one, write the name of the struct and its fields in braces. `qty` has a default of 1, so you can leave it out. If you leave out `item`, the compiler reports `missing_struct_field: item`.

You read a field with a dot, as in `line.qty`.

There are two shorter ways to fill in fields:

- `Line { item }` uses the variable that has the same name as the field.
- `Line { qty: 6, ..old }` takes all other fields from `old`, which is another `Line`.

```blood
struct Line { item: str, qty: u64 = 1 }

test "a line of an order" {
    let line = Line { item: "tea" }
    assert line.item == "tea"
    assert line.qty == 1
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/structs) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `missing_struct_field`*

---

## Methods

A method is a function that belongs to a type. In the example, `Line.total` starts with the name of the type, and its first parameter is a `Line`. So you can call it with a dot after a value: `line.total()` is the same as `Line.total(line)`.

`Line.new` belongs to `Line` too, but creates one instead of taking one. You call it as `Line.new(4)`. `new` is the usual name for such a function.

A method can change the value before the dot if its first parameter is marked `mut`:

```
fn Line.clear(mut l: Line) { l.qty = 0 }
```

There is no `->` here, because this method returns nothing.

If you call a plain function with a dot, the compiler reports `dot_call`: there is no such method.

```blood
struct Line { price: u64, qty: u64 }

fn Line.new(price: u64) -> Line {
    Line { price, qty: 1 }
}

fn Line.total(l: Line) -> u64 {
    l.price * l.qty
}

test "a method call" {
    let line = Line.new(4)
    assert line.total() == 4
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/methods) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `dot_call`*

---

## Enums

An enum is a type that lists all its possible variants, and a value is always exactly one of them. A `Parcel` in the example is either `Waiting` or `Sent`. A variant can have data of its own, such as the `day` in `Sent`.

The full name of a variant is `Parcel.Waiting`. Where the compiler expects a `Parcel` anyway, as in the test, `.Waiting` is enough.

`p is .Waiting` is `true` if `p` is that variant, and `false` if it is another.

```blood
enum Parcel { Waiting, Sent { day: u64 } }

fn is_waiting(p: Parcel) -> bool {
    p is .Waiting
}

test "checks the variant" {
    assert is_waiting(.Waiting)
    assert !is_waiting(.Sent { day: 3 })
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/enums) · Blood guide: [Syntax](../../blood-guides/language.md)*

---

## Matching on enums

`match` compares a value with patterns, from top to bottom. The first pattern that fits decides which code runs. Like `if`, a `match` has a value.

`.Circle(r)` fits every circle, and gives its number the name `r`. If the data has a name in the enum, use that name in braces: `.Sent { day }`.

One line can cover several variants: `.Circle(_) | .Square(_) => 1`. `_` fits anything, so `_ => 0` as the last line covers all the variants that are left.

A `match` has to cover every variant. Without `.Empty => 0` in the example, the compiler reports `non_exhaustive_match: no arm matches Empty`. (An arm is a line of the `match`.) So if you add a variant to an enum later, the compiler shows you each `match` that needs a new line. It doesn't show you those with a `_` line, because they still cover everything.

```blood
enum Shape { Circle(u64), Square(u64), Empty }

fn width(s: Shape) -> u64 {
    match s {
        .Circle(r) => r * 2
        .Square(side) => side
        .Empty => 0
    }
}

test "the width of each shape" {
    assert width(.Circle(5)) == 10
    assert width(.Empty) == 0
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/match) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `non_exhaustive_match`*

---

## Optional values

A value that can be missing has the type `Option`. An `Option<u64>` is either `.Some(n)`, with a number in it, or `.None`. Blood has no `null`. In the example, `seat` is an `Option`, because not every visitor has a seat number.

You can't calculate with an `Option<u64>`, because it could be `.None`. There are three ways to get the number out:

- `seat ?? 0` is the number, or 0 if there is none.
- `if seat is .Some(n) { .. }` runs only if there is a number, and calls it `n`.
- `let .Some(n) = seat else { .. }` runs the code after `else` if there is no number. That code has to leave the function or the loop, for example with `return`. After this line, `n` is the number.

```blood
fn seat_text(seat: Option<u64>) -> str {
    let .Some(n) = seat else {
        return "standing"
    }
    "seat $n"
}

test "with and without a seat" {
    assert seat_text(.Some(4)) == "seat 4"
    assert seat_text(.None) == "standing"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/options) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `type_mismatch`*

---

## Derived traits

You can't compare two values of a new type with `==`, and you can't insert a value of it in a text. The compiler reports `trait_impl`, because the functions for that are missing. (A trait is a set of functions that a type can have.)

`@derive` above the type adds them:

- `Eq` is for `==`. Two values are equal if all their fields are equal.
- `Show` is for inserting a value in a text, as in the example.
- `Copy` copies a value whenever you assign it or pass it on. Without `Copy`, the value can be moved instead, which the subject "Ownership" explains. A type that contains text or a list can't have `Copy`.

If you need more than one, write `@derive(Eq, Show)`.

```blood
@derive(Show)
struct Point { x: i64, y: i64 }

test "shows a point" {
    let p = Point { x: 1, y: 2 }
    assert "at $p" == "at Point { x: 1, y: 2 }"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/derive) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `trait_impl`*

---

## Refinement types

A refinement type is a type with a condition. A `Percent` in the example is a `u64` that is at most 100, so a function that takes a `Percent` doesn't have to check that.

You can use a plain number as a `Percent` only if the compiler can prove that the condition is true. It can do that for `80`, and for `n` inside `if n <= 100 { .. }`. It rejects `130`, and also an `n` that could be any number.

`Percent.check(n)` works for every number. It returns an `Option`: `.Some` with the `Percent` in it, or `.None` if the number is too high.

```blood
type Percent = u64 where self <= 100

fn is_valid(n: u64) -> bool {
    Percent.check(n) is .Some(_)
}

test "checks the range" {
    assert is_valid(80)
    assert !is_valid(130)
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/limits) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `type_mismatch`*
