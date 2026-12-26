# Services

Using files, the clock and the network, and replacing them in tests.

> **Source & Attribution:** Adapted from [Bloodletter](https://bloodletter.vibes.dev/) ([aewing/bloodletter](https://github.com/aewing/bloodletter), commit `3a68ac7`, 2026-12-26), targeting Blood `v0.0.23`. Licensed under the [MIT License](../LICENSE) — Copyright (c) 2026 Bloodletter contributors.

## Lessons in this chapter

- [Using services](#using-services) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/needs)
- [Implementing a service with a layer](#implementing-a-service-with-a-layer) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/layers)
- [Providing a layer](#providing-a-layer) — [Interactive lesson](https://bloodletter.vibes.dev/#/learn/providing)

---

## Using services

Files, the clock and the network are services in Blood. A service is a list of functions, such as `Clock` in the example, which has the function `hour`.

A function that uses a service lists it after the return type: `needs { Clock }`. A function that calls it has to list the service too, as `sign` does, or provide it, as the test does. Otherwise the compiler reports `service_wiring`.

So the top of a function shows every service that you have to provide before you can call it, even if it is another function that uses the service.

The next two lessons explain `layer` and `provide`.

```blood
service Clock { fn hour() -> u64 }

fn is_open() -> bool needs { Clock } {
    Clock.hour() >= 9
}

fn sign() -> str needs { Clock } {
    if is_open() { "Open" } else { "Closed" }
}

layer Morning: Clock {
    fn hour() -> u64 { 10 }
}

test "open in the morning" {
    provide { Morning } {
        assert sign() == "Open"
    }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/needs) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `service_wiring`*

---

## Implementing a service with a layer

A service only lists functions. A layer contains their code. In the example, the service `Weather` says that there is a function `report`, and the layer `Always` says what it does.

One service can have several layers. A program could have one that asks a weather station, and its tests one like `Always`, which reports the same temperature for every city.

A layer can have parameters. You set them where you use the layer, as in `Always(20)`.

If a function of the service is missing in the layer, the compiler reports `layer_service_mismatch`.

```blood
service Weather { fn report(city: str) -> str }

layer Always(degrees: u64): Weather {
    fn report(city: str) -> str { "$city: $degrees" }
}

test "the same weather everywhere" {
    provide { Always(20) } {
        assert Weather.report("Oslo") == "Oslo: 20"
    }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/layers) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `layer_service_mismatch`*

---

## Providing a layer

`provide { FakeMail } { .. }` decides which layer is used for a service. It applies to the code in the second pair of braces, and to the functions called from there. So the test in the example can call `invite` without sending a real mail.

A program usually provides its real layers once, in `main`.

If a function uses a service that it neither provides nor lists under `needs`, the compiler reports `service_wiring`.

```blood
service Mail { fn send(to: str) -> str }

layer FakeMail: Mail {
    fn send(to: str) -> str { "fake to $to" }
}

fn invite(name: str) -> str needs { Mail } {
    Mail.send(name)
}

test "sends no real mail" {
    provide { FakeMail } {
        assert invite("Bo") == "fake to Bo"
    }
}
```

*[Open interactive lesson & exercises on Bloodletter](https://bloodletter.vibes.dev/#/learn/providing) · Blood guide: [Effects and errors](../../blood-guides/effects.md) · Compiler diagnostics: `service_wiring`, `missing_provider`*
