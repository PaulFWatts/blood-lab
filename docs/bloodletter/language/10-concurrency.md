# Concurrency

Running tasks at the same time.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Running two tasks at once](#running-two-tasks-at-once) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/side-by-side)
- [Processing a list in parallel](#processing-a-list-in-parallel) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/parallel-lists)
- [Starting and joining tasks](#starting-and-joining-tasks) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/scopes)

---

## Running two tasks at once

`all { square(x), square(y) }` runs both calls at the same time, and waits until both are finished. This is useful if each of them takes a while, for example because it loads something. `let (a, b)` gives names to the two results, in the order of the calls.

If a call can fail, put `?` after it. As soon as one fails, the other is stopped.

A call that runs at the same time as others is a task. Running tasks is a service, so the function needs `std.tasks.Tasks`. The test provides `Deterministic`, a layer that always runs them in the same order. A program provides `std.tasks.PoolTasks` in `main`, which really runs them at the same time.

```blood
fn square(n: u64) -> u64 { n * n }

fn both(x: u64, y: u64) -> u64
needs { std.tasks.Tasks } {
    let (a, b) = all { square(x), square(y) }
    a + b
}

test "adds both results" {
    provide { std.tasks.Tasks.Deterministic } {
        assert both(3, 4) == 25
    }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/side-by-side) · Blood guide: [Concurrency](../../blood-guides/concurrency.md) · Compiler diagnostics: `service_wiring`*

---

## Processing a list in parallel

`std.tasks.par_map` calls a closure for every item of a list and returns a list of the results. It works on several items at the same time, one on each core of the processor. (A core can run code independently of the others.)

The results are in the same order as the items, even if a later one is finished first.

Starting tasks takes some time too. `par_map` is for work that takes long, such as making pictures smaller. For something as short as in the example, a list comprehension is usually faster.

```blood
fn letters(words: Vec<str>) -> Vec<u64>
needs { std.tasks.Tasks } {
    std.tasks.par_map(words, { w => w.len() })
}

test "keeps the order" {
    provide { std.tasks.Tasks.Deterministic } {
        assert letters(["coffee", "tea"]) == [6, 3]
    }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/parallel-lists) · Blood guide: [Concurrency](../../blood-guides/concurrency.md) · Compiler diagnostics: `service_wiring`*

---

## Starting and joining tasks

`fork { load() }` starts a task and doesn't wait for it. Your code continues while the task runs. `std.tasks.Task.join_ok(move task)` waits until the task is finished, and returns its result.

You can only use `fork` inside a `scope`. The scope ends when all of its tasks have ended.

A task is a linear value, so you have to do something with it. If you never join it, the compiler reports `linear_not_consumed`.

`join_ok` is for tasks that can't fail. For other tasks, use `std.tasks.Task.join`. It returns either the result or the failure.

```blood
fn load() -> u64 { 40 }

fn total() -> u64
needs { std.tasks.Tasks } {
    scope {
        let task = fork { load() }
        let mine: u64 = 2
        let loaded = std.tasks.Task.join_ok(move task)
        loaded + mine
    }
}

test "waits for the task" {
    provide { std.tasks.Tasks.Deterministic } {
        assert total() == 42
    }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/scopes) · Blood guide: [Concurrency](../../blood-guides/concurrency.md) · Compiler diagnostics: `linear_not_consumed`*
