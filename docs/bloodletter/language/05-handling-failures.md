# Handling failures

Declaring failures, passing them on and handling them.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Functions that can fail](#functions-that-can-fail) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/failing)
- [Passing failures on with ?](#passing-failures-on-with) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/passing-on)
- [Fallback values](#fallback-values) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/fallbacks)
- [Handling each failure](#handling-each-failure) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/catching)
- [Cleaning up with defer](#cleaning-up-with-defer) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/cleanup)

---

## Functions that can fail

A function that can fail lists its failures after the return type: `fails { TooLong }`. A failure is a type of your own, usually a struct with details about the problem. Here, `by` is how much too long the name is.

`fail TooLong { by: 3 }` ends the function at once, without a result. If the failure isn't listed, the compiler reports `unhandled_failure`. So you can always see at the top of a function what can go wrong.

The test needs the `?` because `username` can fail. The next lesson explains it.

```blood
struct TooLong { by: u64 }

fn username(name: str) -> str
fails { TooLong } {
    if name.len() > 8 {
        fail TooLong { by: name.len() - 8 }
    }
    name.clone()
}

test "accepts a short name" {
    assert username("ada")? == "ada"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/failing) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `unhandled_failure`*

---

## Passing failures on with ?

If you call a function that can fail, you have to do something about the failure. The simplest thing is to pass it on, with `?` after the call.

In the example, `first(xs)?` is the result of `first`. But if `first` fails, `double_first` ends too, with the same failure. That's why `double_first` also needs `fails { Empty }`.

If you forget the `?` or the `fails`, the error is `unhandled_failure`. Its message says which of the two is missing.

A test doesn't have to list failures. If a call with `?` fails there, the test fails.

```blood
struct Empty {}

fn first(xs: Vec<u64>) -> u64
fails { Empty } {
    if xs.is_empty() { fail Empty {} }
    xs[0]
}

fn double_first(xs: Vec<u64>) -> u64
fails { Empty } {
    first(xs)? * 2
}

test "uses the result" {
    assert double_first([4, 9])? == 8
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/passing-on) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `unhandled_failure`*

---

## Fallback values

`seats(row) ?? 0` is 0 if the call fails. It is the same `??` that you use for an `Option`. `seats_or_none` therefore always has a result, and doesn't have to list the failure.

You don't see why the call failed, so only use `??` if the same value is right for every failure. The next lesson shows how to handle each one separately.

```blood
struct NoSuchRow {}

fn seats(row: u64) -> u64 fails { NoSuchRow } {
    if row > 9 { fail NoSuchRow {} }
    row * 10
}

fn seats_or_none(row: u64) -> u64 {
    seats(row) ?? 0
}

test "a missing row has no seats" {
    assert seats_or_none(3) == 30
    assert seats_or_none(12) == 0
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/fallbacks) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `unhandled_failure`*

---

## Handling each failure

With `try` and `catch`, you decide for each failure what happens. `sign` in the example always returns a text. If `enter` succeeds, that is `Welcome`. If it fails with `Closed`, the line `Closed { opens } => ..` runs, and can use the field `opens`.

Calls that can fail still need a `?` inside `try`. There it doesn't end the function, but jumps to `catch`.

`catch` has to cover every failure that is possible, like a `match`. If one is missing, the compiler reports `non_exhaustive_match` and names it. If you only want to handle some of them, end with `_ => ?`, which passes the others on to the caller.

```blood
struct Closed { opens: u64 }

fn enter(hour: u64) -> str fails { Closed } {
    if hour < 9 { fail Closed { opens: 9 } }
    "Welcome"
}

fn sign(hour: u64) -> str {
    try { enter(hour)? } catch {
        Closed { opens } => "Opens at $opens"
    }
}

test "both outcomes" {
    assert sign(10) == "Welcome"
    assert sign(7) == "Opens at 9"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/catching) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `non_exhaustive_match`, `unhandled_failure`*

---

## Cleaning up with defer

`defer` runs code at the end of a block, no matter how the block ends: after its last line, with `return`, or with a failure. In the example, the lamp is switched off even if `read` returns early.

Write the `defer` directly after the step that it belongs to, such as opening a file. If the block ends before it gets to the `defer`, that code doesn't run.

If there are several, the last one runs first. `errdefer` only runs if the block ends with a failure.

```blood
struct Lamp { on: bool }

fn read(mut lamp: Lamp, tired: bool) -> u64 {
    lamp.on = true
    defer lamp.on = false
    if tired { return 0 }
    1
}

test "the lamp is always off afterwards" {
    let lamp = Lamp { on: false }
    assert read(mut lamp, true) == 0
    assert !lamp.on
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/cleanup) · Blood guide: [Effects and errors](../../blood-guides/effects.md)*
