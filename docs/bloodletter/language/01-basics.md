# Basics

Functions, numbers, conditions, loops and text.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Functions and return values](#functions-and-return-values) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/functions)
- [Number types and conversion](#number-types-and-conversion) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/numbers)
- [Choosing with if and else](#choosing-with-if-and-else) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/choices)
- [Integer overflow](#integer-overflow) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/overflow)
- [Loops and ranges](#loops-and-ranges) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/loops)
- [Building text](#building-text) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/text)

---

## Functions and return values

`double` below is a function: a piece of code with a name. It takes a number and returns twice that number. The test calls it with 4 and checks that the result is 8.

`n` is a parameter, the name for the number that `double` is given. The type after it says what kind of value that is: `u64` means a whole number from 0 up. The type after `->` is that of the result.

A function returns the value of its last expression. An expression is code that has a value, such as `n * 2`. `return` is only needed to leave a function early. Semicolons are optional.

`let total = n * 2` stores the value under a name for the lines after it. The line itself has no value. If it comes last, you get the error: expected `u64`, found `()`. The `()` means no value.

Leave `namespace` and `pub` in the exercises as they are.

```blood
fn double(n: u64) -> u64 { n * 2 }

test "doubles a number" {
    assert double(4) == 8
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/functions) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `type_mismatch`*

---

## Number types and conversion

These are the most common types for numbers:

- `u8`: whole numbers from 0 to 255
- `u64`: whole numbers from 0 to about 18 billion billion
- `i64`: whole numbers that can be negative
- `f64`: decimals, always with a point, such as `5.0`

The digits say how many bits (zeros and ones) the number is stored in. There are sizes in between, such as `u32`. A plain `5` gets the type that the code around it expects, and `5u64` is always a `u64`.

Blood never converts a number unless you tell it to. If you leave out `.to_u64()` in the example, the compiler, which checks and translates your code, reports `expected u8, found u64: convert it with .to_u8()`. That advice is wrong here, because the 1000 in the test doesn't fit in a `u8`. Convert the smaller type to the larger one.

```blood
fn total(small: u8, big: u64) -> u64 {
    small.to_u64() + big
}

test "adds two number types" {
    assert total(200, 1000) == 1200
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/numbers) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `type_mismatch`*

---

## Choosing with if and else

In the example, a parcel costs 9 to send if it weighs more than 10, and otherwise 4.

`if` checks the condition `weight > 10`. If it is true, the code in the first `{` and `}` runs, and if not, the code after `else`. These two parts are called branches.

A condition is a `bool`, which is `true` or `false`. You can write `==` for equal and `!=` for not equal, and combine conditions with `&&` (and), `||` (or) and `!` (not).

In Blood, `if` is an expression: its value is that of the branch that ran. You can store it, as the example does with `cost`, or return it. Both branches must have the same type. (Blood has no `? :`.)

`else if` adds a third case. If nothing should happen otherwise, you can leave out `else`, but then the `if` has no value.

```blood
fn shipping(weight: u64) -> u64 {
    let cost = if weight > 10 { 9 } else { 4 }
    cost
}

test "heavy parcels cost more" {
    assert shipping(12) == 9
    assert shipping(3) == 4
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/choices) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `type_mismatch`*

---

## Integer overflow

A `u8` can't be larger than 255. If you add 200 and 100 and both are a `u8`, the program stops with the error `integer_overflow`. The same happens if you subtract 5 from 3 and both are a `u64`, because that type has no negative numbers.

To avoid it, compare the numbers before you calculate, as the example does. If the result is too large for the type, you can also convert the numbers to a larger one first.

When you convert back, make sure that the result fits, because a conversion never stops the program. With `to_u8()`, 256 becomes 0 and 300 becomes 44, because after 255 the count starts again at 0.

```blood
fn distance(from: u64, to: u64) -> u64 {
    if from > to { from - to } else { to - from }
}

test "is the same in both directions" {
    assert distance(3, 8) == 5
    assert distance(8, 3) == 5
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/overflow) · Blood guide: [Common mistakes](../../blood-guides/traps.md)*

---

## Loops and ranges

A loop runs the same code several times. The example folds a sheet of paper, which doubles the number of layers each time.

- `for i in 0..n` runs the code between `{` and `}` once for each number from 0 up to, but not including, `n`. If `n` is 3, `i` is 0, 1 and 2.
- `for i in 0..=n` includes `n`.
- `for price in prices` goes through a list, such as `[3, 9, 4]`. Each time, `price` is another item. The type of a list of `u64` is `Vec<u64>`.
- `while` repeats as long as a condition is true.
- `break` ends a loop early.

You can give a `let` variable a new value. `layers *= 2` is short for `layers = layers * 2`, and `+=` adds in the same way.

```blood
fn fold(times: u64) -> u64 {
    let layers: u64 = 1
    for i in 0..times { layers *= 2 }
    layers
}

test "each fold doubles the layers" {
    assert fold(0) == 1
    assert fold(3) == 8
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/loops) · Blood guide: [Syntax](../../blood-guides/language.md)*

---

## Building text

`receipt("Tea", 3, 1)` in the example returns `Tea: 4 euros`.

Text is written between double quotes and has the type `str`. In a text, `$item` is replaced by the value of `item`. If you want to calculate something first, put it in braces: `${price + tip}`. For a real dollar sign, write `$$`.

`line.push(" euros")` adds to the end of `line`. It changes `line` itself, so you don't have to store the result.

`line.len()` returns the length in bytes. That isn't always the number of letters, because an `é` takes two.

```blood
fn receipt(item: str, price: u64, tip: u64) -> str {
    let line = "$item: ${price + tip}"
    line.push(" euros")
    line
}

test "adds the tip to the price" {
    assert receipt("Tea", 3, 1) == "Tea: 4 euros"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/text) · Blood guide: [Syntax](../../blood-guides/language.md)*
