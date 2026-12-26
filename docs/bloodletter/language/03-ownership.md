# Ownership

How values are borrowed, changed, moved and copied.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Borrowed parameters](#borrowed-parameters) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/borrow)
- [Mutable parameters](#mutable-parameters) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/mutate)
- [Moving ownership](#moving-ownership) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/move)
- [Copying with clone](#copying-with-clone) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/clone)
- [Views](#views) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/views)
- [Returning views and owned values](#returning-views-and-owned-values) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/returning-views)
- [Removing items from a list](#removing-items-from-a-list) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/elements)
- [Moving a field out of a struct](#moving-a-field-out-of-a-struct) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/fields)
- [Reading and writing at the same time](#reading-and-writing-at-the-same-time) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/one-writer)
- [Linear types](#linear-types) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/linear)

---

## Borrowed parameters

Every value in Blood has one owner. If you pass a value to a function, a plain parameter such as `name: str` only borrows it: the function can read the value, but the caller still owns it. That's why the test can use `name` after it has called `greet`.

A function can't give away what it borrows, for example by putting it in a list. The compiler reports `moved_read_param`. If the function has to store the text, it needs a copy of its own: `name.clone()`.

```blood
fn greet(name: str) -> str { "Hi $name" }

test "the caller keeps the value" {
    let name = "Ada"
    assert greet(name) == "Hi Ada"
    assert name == "Ada"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/borrow) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `moved_read_param`*

---

## Mutable parameters

A function can change a value that it borrows if the parameter is marked `mut`. `add_tax` in the example adds 2 to the caller's `price`, which is 12 afterwards.

The call needs `mut` too, as in `add_tax(mut price)`, so that you can see there that the value may change. If you put the value before the dot, as in `score.add_point()`, you leave it out.

If `mut` is missing at the parameter, the compiler reports `cannot_mutate_immutable_borrow`. If it is missing at the call, it reports `convention_mismatch`.

```blood
fn add_tax(mut price: u64) { price += 2 }

test "changes the caller's variable" {
    let price: u64 = 10
    add_tax(mut price)
    assert price == 12
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/mutate) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `cannot_mutate_immutable_borrow`, `convention_mismatch`, `invalid_inout_argument`*

---

## Moving ownership

A parameter marked `move` takes ownership of the value. After `post(mut box, move letter)`, the caller can't use `letter` any more. If it does, the compiler reports `use_after_move` and shows the line where the value was moved.

In the example, `post` moves the letter into the list `box`, which owns it from then on.

If you still need something from the value, such as one of its fields, copy it before you move the value.

```blood
struct Letter { to: str }

fn post(
    mut box: Vec<Letter>, move letter: Letter,
) {
    box.push(move letter)
}

test "the letter is now in the box" {
    let box: Vec<Letter> = []
    let letter = Letter { to: "Bo" }
    post(mut box, move letter)
    assert box[0].to == "Bo"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/move) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `use_after_move`*

---

## Copying with clone

`let copy = names` doesn't copy a list. There is still only one, and after you change it through `copy`, you can't use `names` any more. The compiler reports `use_after_move`. Copying a long list or text takes time and memory, so Blood only does it if you ask for it.

`names.clone()` creates a second list with the same items. In the example, the copy gets a third name, and `names` still has two.

You also need a copy if a function should return a changed version of a value, but leave the caller's value as it is.

Numbers are different. They are always copied, and so are types with `@derive(Copy)`.

```blood
test "changes only the copy" {
    let names: Vec<str> = ["Ada", "Bo"]
    let copy = names.clone()
    copy.push("Cam")
    assert copy.len() == 3
    assert names.len() == 2
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/clone) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `cannot_mutate_immutable_borrow`, `moved_read_param`*

---

## Views

A view lets you read a value where it is, without copying it. After `let first = names[0]`, `first` is a view of the first name in the list.

You can't change `names` while you still need the view, because the name could then be gone, or be stored somewhere else. The compiler reports `live_view`. In the example, `names.push` comes after the last use of `first`, so it works.

Either finish using the view first, or make a copy: `let first = names[0].clone()`.

```blood
test "uses the view before the change" {
    let names: Vec<str> = ["Ada", "Bo"]
    let first = names[0]
    assert first == "Ada"
    names.push("Cam")
    assert names.len() == 3
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/views) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `live_view`*

---

## Returning views and owned values

A function can return a view, as `first_name` does. You can see that in its type, `-> view str`. The name is in the caller's list, so it still exists after the call.

`shout` creates a new text. It can't return a view of it. The function would still own the text, and what a function owns is freed when it ends. So `shout` returns the text itself, `-> str`, and the caller becomes the owner.

There are two ways to get the error `view_escapes`:

- You return a view of something that the function created. Change the type to `str`.
- The type is `str`, but you return a view such as `names[0]`. Add `.clone()`, or change the type to `view str`.

```blood
fn first_name(names: Vec<str>) -> view str {
    names[0]
}

fn shout(word: str) -> str { "${word}!" }

test "a view and a new value" {
    let names: Vec<str> = ["Ada", "Bo"]
    assert first_name(names) == "Ada"
    assert shout("hey") == "hey!"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/returning-views) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `view_escapes`, `region_escape_return`*

---

## Removing items from a list

You can read `jobs[0]`, but you can't take the item out with `move jobs[0]`, because the list would then have an empty place. The compiler reports `move_from_index`.

These two methods remove an item from the list and return it:

- `jobs.pop()` takes the last item.
- `jobs.remove(i)` takes the item at position `i`. The first position is 0. The items after it close the gap.

Both fail if there is no such item, for example if the list is empty. With `??` you say what to use then, as you do with an `Option`: `jobs.pop() ?? "none"`. The subject "Handling failures" explains this in full.

```blood
test "takes the last item" {
    let jobs: Vec<str> = ["wash", "dry"]
    let last = jobs.pop() ?? "none"
    assert last == "dry"
    assert jobs.len() == 1
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/elements) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `move_from_index`*

---

## Moving a field out of a struct

A `mut` parameter still belongs to the caller, so a struct has to be complete when the function ends. If you move a field out, you have to put another value in its place. In the example, `take_note` moves the note out and then sets `form.note` to an empty text. Without that second step, the compiler reports `mut_place_empty`.

`std.mem.take(mut form.note)` does both at once. It returns the value and leaves an empty one: an empty text, an empty list, or 0 for a number.

```blood
struct Form { note: str }

fn take_note(mut form: Form) -> str {
    let note = move form.note
    form.note = ""
    note
}

test "leaves an empty note" {
    let form = Form { note: "call Bo" }
    assert take_note(mut form) == "call Bo"
    assert form.note == ""
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/fields) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `mut_place_empty`*

---

## Reading and writing at the same time

While a loop goes through a list, you can't add anything to that list. `for price in prices` reads `prices` until the loop ends, and while one part of the code reads a value, no other part can change it. The compiler reports `aliased_loop_source`.

That's why `add_total` in the example only adds up the prices inside the loop. It changes the list after the loop.

If you want to add several things, collect them in a second list first. After the loop, go through the second list and add its items to the first.

You can change the items themselves, if you write `mut` in the loop: `for price in mut prices { price += 1 }`.

```blood
fn add_total(mut prices: Vec<u64>) {
    let total: u64 = 0
    for price in prices { total += price }
    prices.push(total)
}

test "puts the total at the end" {
    let prices: Vec<u64> = [3, 4]
    add_total(mut prices)
    assert prices == [3, 4, 7]
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/one-writer) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `aliased_loop_source`, `aliased_call_arguments`, `call_aliases`*

---

## Linear types

Whoever gets a hotel key has to give it back. In the example, `Key` is marked `linear`, and the compiler checks this: a function that still has a key when it ends doesn't compile. The error is `linear_not_consumed`.

To use up a linear value, move it to a function that finishes with it, such as `give_back`. You can do that only once, because after the move you no longer have the value.

`let Key { room } = move key` takes a struct apart. The key is used up, and its number is now in the variable `room`.

In the standard library, open files are linear, for example. So the compiler finds a file that you never close.

```blood
linear struct Key { room: u64 }

fn give_back(move key: Key) -> u64 {
    let Key { room } = move key
    room
}

test "every key is given back" {
    let key = Key { room: 12 }
    assert give_back(move key) == 12
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/linear) · Blood guide: [Ownership and memory](../../blood-guides/ownership.md) · Compiler diagnostics: `linear_not_consumed`*
