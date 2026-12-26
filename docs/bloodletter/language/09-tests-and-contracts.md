# Tests and contracts

Tests, preconditions and memory limits.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Writing tests](#writing-tests) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/tests)
- [Preconditions with requires](#preconditions-with-requires) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/contracts)
- [Limiting memory allocation](#limiting-memory-allocation) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/budgets)

---

## Writing tests

Every example in this course has a test. You can write your own in the same file as your code. A `test` has a name, and `assert` checks that a condition is true.

If it isn't, the test fails. With `==`, you see both values. For `assert add(1, 2) == 4`, the message contains `3 != 4`.

One test for the normal case isn't enough. Also try unusual values, such as 0, an empty text or an empty list, because functions often go wrong there.

If a call can fail, put `?` after it. The test then fails if the call does.

```blood
fn add(a: u64, b: u64) -> u64 { a + b }

test "adds two numbers" {
    assert add(1, 2) == 3
    assert add(0, 0) == 0
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/tests) · Blood guide: [Testing](../../blood-guides/testing.md)*

---

## Preconditions with requires

A number can't be divided by 0. `share` in the example therefore has a precondition, `requires by > 0`: whoever calls it has to make sure that `by` isn't 0.

If the compiler can see that a call breaks this rule, as in `share(3, 0)`, the code doesn't compile. The error is `contract_violation_static`. In other cases, the condition is checked when the program runs. If it is false, the program stops with `requires_violation`.

`ensures` is a condition for the result. With `ensures { r => r <= n }`, the program stops if the result `r` is larger than `n`.

```blood
fn share(n: u64, by: u64) -> u64
requires by > 0 {
    n / by
}

test "divides the total" {
    assert share(12, 4) == 3
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/contracts) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `contract_violation_static`*

---

## Limiting memory allocation

To create a list, a program has to ask for memory while it runs. This is a heap allocation. It takes time, so you may want to avoid it in code that runs very often.

`@budget(max_heap_allocs: 0)` sets a limit for the function below it. If the function allocates more often than that, the program stops with `heap_budget_exceeded`.

These things allocate:

- creating a list with items in it, also with `split` or `.clone()`
- creating a text that is longer than 23 bytes

Calculating and reading don't. `count_zeros` in the example only goes through a list that already exists.

```blood
@budget(max_heap_allocs: 0)
fn count_zeros(numbers: Vec<u64>) -> u64 {
    let zeros: u64 = 0
    for n in numbers {
        if n == 0 { zeros += 1 }
    }
    zeros
}

test "counts without allocating" {
    let numbers: Vec<u64> = [0, 5, 0]
    assert count_zeros(numbers) == 2
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/budgets) · Blood guide: [Performance](../../blood-guides/perf.md)*
