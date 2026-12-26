# Dates and durations

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

A `Duration` is a length of time and a `Date` is a day in the calendar. All of these are in `std.time`.

**Related lessons:** [Durations](../language/12-standard-library.md#durations) ([interactive](https://bloodletter.vibes.dev/#/learn/durations)), [Dates](../language/12-standard-library.md#dates) ([interactive](https://bloodletter.vibes.dev/#/learn/dates))

The examples on this page start with:

```blood
let day = std.time.parse_date("2028-02-28")?
```

## `std.time.seconds(n: i64) -> std.time.Duration`

Creates a duration from a number of seconds.

```blood
assert std.time.seconds(2) > std.time.seconds(1)
```

## `std.time.millis(n: i64) -> std.time.Duration`

Creates a duration from a number of milliseconds. 1000 milliseconds are one second.

```blood
assert std.time.millis(1000) == std.time.seconds(1)
```

## `std.time.parse_date(s: str) -> std.time.Date`

Converts a text such as `2028-02-28` to a date. Fails if it isn't a valid date.

Fails with `std.Malformed`.

```blood
assert std.time.weekday(std.time.parse_date("2028-12-25")?) is .Mon
```

## `std.time.format_date(d: std.time.Date) -> str`

Converts a date to a text such as `2028-02-28`.

```blood
assert std.time.format_date(day) == "2028-02-28"
```

## `std.time.add_days(d: std.time.Date, n: i64) -> std.time.Date`

Returns the date `n` days later, or earlier if `n` is negative.

```blood
let next = std.time.add_days(day, 1)
assert std.time.format_date(next) == "2028-02-29"
```

## `std.time.add_months(d: std.time.Date, n: i64) -> std.time.Date`

Returns the date `n` months later, or earlier if `n` is negative.

```blood
let next = std.time.add_months(day, 1)
assert std.time.format_date(next) == "2028-03-28"
```

## `std.time.weekday(d: std.time.Date) -> std.time.Weekday`

Returns the day of the week, from `.Mon` to `.Sun`.

```blood
assert std.time.weekday(day) is .Mon
```

## `std.time.is_leap(year: i32) -> bool`

Returns `true` if the year is a leap year.

```blood
assert std.time.is_leap(2028)
```
