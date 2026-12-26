# Standard library

Parsing, sets, files, paths, dates and JSON.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Converting text to numbers](#converting-text-to-numbers) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/parsing)
- [Sets](#sets) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/sets)
- [Reading and writing files](#reading-and-writing-files) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/files)
- [File paths](#file-paths) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/paths)
- [Durations](#durations) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/durations)
- [Dates](#dates) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/dates)
- [Converting structs to and from JSON](#converting-structs-to-and-from-json) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/json)
- [Reading part of a JSON document](#reading-part-of-a-json-document) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/json-parts)

---

## Converting text to numbers

`std.num.parse_u64(text)` converts a text such as `"12"` to a number. Other types have their own functions, such as `parse_i64` and `parse_f64`.

A conversion to a whole number can fail in two ways: `std.Malformed` if the text isn't a number, and `std.Overflow` if the number doesn't fit in the type. A function that passes the failures on with `?` has to list both, with a comma between them. With `??`, as for `"cold"` in the example, it doesn't list any.

Even a space at the end is `std.Malformed`. If there may be one, call `text.trim()` first.

```blood
test "converts text to numbers" {
    assert std.num.parse_i64("-12")? == -12
    let degrees = std.num.parse_i64("cold") ?? 0
    assert degrees == 0
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/parsing) · Compiler diagnostics: `unhandled_failure`*

---

## Sets

A `Set` stores values without duplicates. `guests.insert("Ada")` adds a value and returns `true`. If the value is already in the set, nothing changes and the result is `false`. `guests.contains("Ada")` checks for a value without adding it.

A list has `contains` too, but it compares one item after another, so a set is much faster with many values.

```blood
test "adds each name once" {
    let guests: Set<str> = Set.new()
    assert guests.insert("Ada")
    assert !guests.insert("Ada")
    assert guests.contains("Ada")
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/sets)*

---

## Reading and writing files

`std.sys.Fs.read_text(path)?` reads a file as text. `std.sys.write_text(path, text)?`, without `Fs`, creates a file or replaces its contents.

Tests are easier to write if most of your code doesn't use files directly. Define a small service of your own, such as `Notes` in the example, and use files only in the layer that implements it. A test can then provide a layer that returns fixed text.

The exercise can't use real files, so it has a service like this one.

```blood
service Notes { fn read(name: str) -> str }

fn title(note: str) -> str needs { Notes } {
    "Note: ${Notes.read(note)}"
}

layer Fixed: Notes {
    fn read(_name: str) -> str { "Milk" }
}

test "needs no real file" {
    provide { Fixed } {
        assert title("a.txt") == "Note: Milk"
    }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/files) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `unhandled_failure`*

---

## File paths

`std.path.file_name("notes/today.txt")?` returns the last part of a path, `today.txt`. It fails if there is none. `std.path.join("notes", "today.txt")` puts two paths together. But if the second one starts with `/`, you only get the second one.

In a path, `..` means the folder above. So `photos/../notes` begins with `photos`, but it leads to `notes`. `std.path.normalize(path)` works out where a path leads.

This is important if somebody else can choose the path, such as a visitor of your website. With `..` they could reach files outside the folder. Normalise the path first, and check it after that.

```blood
test "works out where a path leads" {
    let path = "photos/../notes"
    assert std.path.normalize(path) == "notes"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/paths)*

---

## Durations

A length of time has its own type, `std.time.Duration`. You create one with a function for the unit, such as `std.time.seconds(2)` or `std.time.millis(250)`.

You can compare two durations, even if you used different units. You can't compare a duration with a plain number, because a number has no unit. The compiler reports: expected `std.time.Duration`, found `u64`.

```blood
test "compares different units" {
    let short = std.time.millis(900)
    let long = std.time.seconds(2)
    assert short < long
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/durations) · Compiler diagnostics: `type_mismatch`*

---

## Dates

`std.time.add_days(date, 3)` returns the date three days later. It takes into account how long each month is, and leap years. With a negative number you go back.

`std.time.parse_date("2028-02-28")?` converts a text to a date. It fails if the text has another format, or if there is no such day, as with 30 February. `std.time.format_date(date)` converts a date back to text.

`std.time.weekday(date)` returns the day of the week. The result is an enum with the variants `.Mon`, `.Tue` and so on, up to `.Sun`.

```blood
test "2028 is a leap year" {
    let day = std.time.parse_date("2028-02-28")?
    let next = std.time.add_days(day, 1)
    let text = std.time.format_date(next)
    assert text == "2028-02-29"
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/dates) · Compiler diagnostics: `unhandled_failure`*

---

## Converting structs to and from JSON

JSON is a text format that many programs use to exchange data. A pet could look like this: `{"name":"Rex","age":4}`. In the example, there is a `\` before each `"` of the JSON, because a plain `"` would end the text.

With `@derive(std.Json)` above a struct, you can convert it in both directions:

- `std.json.encode(pet)` returns the JSON for a pet.
- `std.json.decode<Pet>(text)?` returns a `Pet`. The type in `<>` says what you expect.

`decode` fails if a field is missing, unless it is an `Option` or has a default value. Fields that the struct doesn't have are ignored.

```blood
@derive(std.Json)
struct Pet { name: str, age: u64 }

test "reads a pet from JSON" {
    let text = "{\"name\":\"Rex\",\"age\":4}"
    let pet = std.json.decode<Pet>(text)?
    assert pet.name == "Rex"
    assert pet.age == 4
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/json) · Compiler diagnostics: `trait_impl`*

---

## Reading part of a JSON document

If you need one value from a large JSON document, you don't have to write a struct for all of it. A cursor goes to the value step by step.

`std.json.Cursor.new(json)` starts at the outside. From there, `.field("user")?` goes to a field, and `.index(0)?` to the first item of an array. When you have arrived, `.as_u64()?` or `.as_str()?` returns the value. Every step can fail, for example because there is no such field.

`start.u64_or("port", 80)?` is for a number that may be missing. It returns 80 if there is no field `port`, but still fails if `port` isn't a number.

The cursor reads bytes. If you have a `str`, use `std.bytes.of_str(text)`.

```blood
test "reads one value" {
    let json = b"{\"user\":{\"ages\":[36, 4]}}"
    let start = std.json.Cursor.new(json)
    let ages = start.field("user")?.field("ages")?
    assert ages.index(0)?.as_u64()? == 36
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/json-parts)*
