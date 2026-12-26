# Tasks

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

A task is work that runs at the same time as other work. A function that runs tasks lists `std.tasks.Tasks` under `needs`. A program provides `std.tasks.PoolTasks`, which uses several threads. A test can provide `std.tasks.Tasks.Deterministic`, which runs the tasks in the same order every time.

**Related lessons:** [Running two tasks at once](../language/10-concurrency.md#running-two-tasks-at-once) ([interactive](https://bloodletter.vibes.dev/#/learn/side-by-side)), [Processing a list in parallel](../language/10-concurrency.md#processing-a-list-in-parallel) ([interactive](https://bloodletter.vibes.dev/#/learn/parallel-lists)), [Starting and joining tasks](../language/10-concurrency.md#starting-and-joining-tasks) ([interactive](https://bloodletter.vibes.dev/#/learn/scopes))

## `std.tasks.par_map(items: [T], f: |T| -> U) -> Vec<U>`

Calls a function on every item of a list, on several processor cores. Returns the results in the order of the items.

Needs `std.tasks.Tasks`.

```blood
provide { std.tasks.Tasks.Deterministic } {
    let numbers: Vec<u64> = [1, 2]
    let doubled = std.tasks.par_map(numbers, { n => n * 2 })
    assert doubled == [2, 4]
}
```

## `std.tasks.Task.join_ok(move t: Task<T, NoError>) -> T`

Waits for a task that can't fail and returns its result.

Needs `std.tasks.Tasks`.

```blood
provide { std.tasks.Tasks.Deterministic } {
    scope {
        let task = fork { 40u64 + 2 }
        assert std.tasks.Task.join_ok(move task) == 42
    }
}
```

## `std.tasks.Task.join(move t: Task<T, E>) -> Result<T, E>`

Waits for a task that can fail. Returns `.Ok(result)` or `.Err(failure)`.

Needs `std.tasks.Tasks`.

## `std.tasks.Task.cancel(move t: Task<T, E>)`

Asks a task to stop, and doesn't return its result.

Needs `std.tasks.Tasks`.
