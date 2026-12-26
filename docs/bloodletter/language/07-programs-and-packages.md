# Programs and packages

Starting a program, and dividing its code into namespaces and packages.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [The main function](#the-main-function) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/main)
- [Command-line arguments](#command-line-arguments) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/arguments)
- [Namespaces](#namespaces) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/namespaces)
- [Packages](#packages) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/packages)
- [Visibility: pub and priv](#visibility-pub-and-priv) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/visibility)
- [Capabilities](#capabilities) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/capabilities)

---

## The main function

A Blood program starts in the function `main` and ends when `main` returns.

To try the example on your own computer, save it as `trip.blood`, open a terminal (a window for typing commands) in the same folder and enter `blood run trip.blood`. It prints `That costs 30 euros.` Without the `\n`, the terminal's next output would be on the same line.

So far, the caller of a function has provided its layers. When a program starts, `main` has no caller, so Blood provides the real layers of its own services, such as the one of `std.sys.Stdio` that prints. It doesn't know which layer you want for a service of your own, so you usually provide that one in `main`.

`main` can return a `u8`, the exit status. Other programs use it to find out if yours worked: 0 if it did, any other number if it didn't. If `main` fails, it is 1. If it returns nothing, it is 0.

```blood
fn cost(km: u64) -> u64 { km * 12 / 100 }

pub fn main() needs { std.sys.Stdio }
fails { std.sys.IoError } {
    std.sys.Stdio.write_out("That costs ${cost(250)} euros.\n")?
}

test "250 km cost 30 euros" {
    assert cost(250) == 30
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/main) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `type_mismatch`, `service_wiring`*

---

## Command-line arguments

Command-line arguments are the words that someone types after a program's name, like the `250` in `trip 250`. While you work on it, you enter `blood run trip.blood -- 250`. The `--` only separates your program's arguments from those of `blood run`.

`std.os.args()` returns the arguments as a list of text and needs `std.sys.Env`. If you enter `far` instead of `250`, the example returns 1 and prints:

```
usage: trip KM
```

`KM` is where the number should go. `distance` returns `.None` for `far`, for no arguments and for more than one. `main` then prints this line with `eprintln`, which uses standard error, a second output for problems. `eprintln` ignores its own failures, so there is no `?`.

`distance` could call `std.os.args()` itself, but then its tests would need a layer. As it is, they just pass a list.

Many programs also have options: arguments such as `--long` that change what the program does. (The type `Option` is something else.)

```blood
fn distance(args: Vec<str>) -> Option<u64> {
    if args.len() != 1 { return .None }
    try { .Some(std.num.parse_u64(args[0])?) } catch { _ => .None }
}

pub fn main() -> u8 needs { std.sys.Env, std.sys.Stdio }
fails { std.sys.IoError } {
    let .Some(km) = distance(std.os.args()) else {
        std.sys.Stdio.eprintln("usage: trip KM")
        return 1
    }
    std.sys.Stdio.write_out("That costs ${km * 12 / 100} euros.\n")?
    0
}

test "expects one number" {
    assert distance(["250"]) == Option.Some(250)
    assert distance(["far"]) is .None
    assert distance([]) is .None
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/arguments)*

---

## Namespaces

In the example, the car and the train both have a function called `cost`. That works because the two are in different namespaces.

A namespace is a named group of code. `namespace trip.car` puts everything below it into the group `trip.car`, up to the next such line. The example has three of these lines, but most files have only one, at the top. What the file is called makes no difference, and several files can share a namespace.

Inside its own namespace, a function needs only its short name. From elsewhere you use the full name, as in `trip.car.cost(km)`, and there is nothing to import. If you write just `cost` there, the compiler answers `cost is not bound; did you mean trip.car.cost or trip.train.cost?`

`trip.car` looks like a part of `trip`, but code in `trip.car` can't use the short names of `trip`. The other way round there is a shortcut: in `trip`, you can write `train.cost` for `trip.train.cost`.

```blood
namespace trip.car

pub fn cost(km: u64) -> u64 { km * 12 }

namespace trip.train

pub fn cost(km: u64) -> u64 { 500 + km * 8 }

namespace trip

fn is_train_cheaper(km: u64) -> bool {
    train.cost(km) < trip.car.cost(km)
}

test "the train is cheaper for long trips" {
    assert is_train_cheaper(200)
    assert !is_train_cheaper(50)
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/namespaces) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `unbound_name`*

---

## Packages

Say you write a second program that has to know how much fuel a trip takes. If you copy the function `litres`, you'll have to fix every mistake twice. If you move it to a package of its own, both programs can use it.

A package is a folder with a file `package.blood`, the manifest. The code in the example belongs to two packages:

```
workspace.blood
fuel/package.blood
fuel/fuel.blood
trip/package.blood
trip/main.blood
```

This is the manifest of `trip`:

```
Package {
    name: "trip"
    entry: "trip.main"
    deps: [Dep { name: "fuel" }]
}
```

`entry` is the function in which the program starts. `fuel` has none, since it is a library: code for other packages. `deps` lists the packages that `trip` uses. Blood finds `fuel` through `workspace.blood`, which says `Workspace { members: ["fuel", "trip"] }`.

A package normally uses its own name as its namespace, so `fuel.litres` is a full name here, not short for `trip.fuel.litres`.

```blood
namespace fuel

pub fn litres(km: u64) -> u64 { km * 6 / 100 }

namespace trip

fn cost(km: u64, cents_per_litre: u64) -> u64 {
    fuel.litres(km) * cents_per_litre / 100
}

test "300 km cost 27 euros" {
    assert cost(300, 150) == 27
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/packages) · Blood guide: [Packages](../../blood-guides/packages.md)*

---

## Visibility: pub and priv

Everything is public in Blood unless you mark it `priv`. The tank in the example takes at most 50 litres, and `fill` never puts in more. But if `level` were public, any code could write `tank.level = 80`. Because it is `priv`, only code in the namespace `fuel` can change it. In `trip`, that line gives the error `sealed_field_write`.

For the same reason, `trip` can't create a tank with `Tank { level: 80 }`. It has to call `fuel.Tank.new`. The rest of the package can still read a `priv` field, but other packages can't.

You can mark other things `priv` too:

- A function, type or constant can then be used only in its file, and in files of the package with the same namespace.
- A method can be called only in its file.

The word `pub` only shows that something is public on purpose.

`tank.fill(30)` needs no full name: Blood looks for `fill` in the type's namespace.

```blood
namespace fuel

pub struct Tank { priv level: u64 }

pub fn Tank.new() -> Tank { Tank { level: 0 } }

pub fn Tank.fill(mut t: Tank, litres: u64) {
    t.level += litres
    if t.level > 50 { t.level = 50 }
}

pub fn Tank.litres(t: Tank) -> u64 { t.level }

namespace trip

test "a tank never holds more than 50 litres" {
    let tank = fuel.Tank.new()
    tank.fill(30)
    tank.fill(30)
    assert tank.litres() == 50
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/visibility) · Blood guide: [Syntax](../../blood-guides/language.md) · Compiler diagnostics: `sealed_field_write`, `privacy_violation`, `unbound_name`*

---

## Capabilities

`csv` is a package that you can download to read tables. You may want to know if it also opens your files or uses the network. By default it can't: a downloaded package gets a real layer only if your manifest allows it. Such a permission is called a capability.

Common ones are `.Stdio` for printing, `.Env` for arguments and environment variables, `.Fs` for files and `.Net` for the network. This manifest lists two:

```
Package {
    name: "trip"
    entry: "trip.main"
    caps: [.Env, .Stdio]
    deps: [Dep {
        name: "csv"
        source: .Blood
    }]
}
```

These two are for `trip` itself. If `main` also needed files, the compiler would reject it. Without `caps`, `main` gets what it needs. `csv` gets nothing, unless you put a separate `caps` in its `Dep`.

A library should leave real layers to its caller. `currency` in the example needs `std.sys.Env`, and the test provides `std.sys.Env.Empty`, a layer without environment variables (settings for a program).

```blood
pub fn currency() -> str needs { std.sys.Env } {
    std.os.env("TRIP_CURRENCY") ?? "euros"
}

test "without a setting, prices are in euros" {
    provide { std.sys.Env.Empty } { assert currency() == "euros" }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/capabilities) · Blood guide: [Packages](../../blood-guides/packages.md) · Compiler diagnostics: `service_wiring`*
