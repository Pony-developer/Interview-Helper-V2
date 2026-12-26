Напишіть канарковий реліз, який сам іде вперед, доки все гаразд, і сам повертається, коли погано.

`bucket(user, name)` — число від 0 до 99: `int(sha256(f"{name}:{user}".encode()).hexdigest(), 16) % 100`.

`Canary(name, stages, need)`: `stages` — частки у відсотках, `[1, 5, 25, 100]`, `need` — скільки запитів **від початку сходинки** має бути в кожної групи, перш ніж ухвалювати рішення.

`version(user)` повертає `"new"`, якщо кошик менший за поточну частку, інакше `"old"`. Після повернення це `"old"` для всіх.

`record(user, ok, seconds)` додає запит до групи, до якої користувач належить зараз. Під час переходу на наступну сходинку лічильники очищуються.

`step()` повертає рішення й записує його в `self.log`:

- роботу завершено (`done` або `rolled back`): поверніть цей статус, у журнал нічого не додавайте;
- **швидке повернення**: якщо нова група вже має щонайменше 20 запитів і її частка помилок більша за частку старої більш як на 0,10 (не чекаючи `need`): `rolled back: errors 40% against 2%`;
- якась група ще не має `need` запитів: `wait: 12/100`, де число — менша група. На 100% старої групи немає, тож дивимося лише на нову, а порівнюємо з **останніми відомими** числами старої;
- частка помилок нової групи більша більш як на 0,02: `rolled back: errors 5% against 1%`;
- середній час нової більший понад 1,3 раза: `rolled back: 3.0 s against 1.0 s`;
- інакше йдемо далі: `5% -> 25%`, а після останньої сходинки `done`.

`self.status` — `running`, `rolled back` або `done`. У `log` — повні тексти рішень без повторення того самого `wait` поспіль (як і будь-якого іншого рядка).

Якщо стара група порожня (до неї ще нічого не записували), вважайте, що помилок у неї 0, а час не порівнюйте.

## Очікуваний результат

```text
shares: [15, 85, 479, 2000] | always the same: True
--- everything's fine
wait: 28/100
wait: 39/100
wait: 60/100
wait: 85/100
5% -> 25%
25% -> 100%
done
= done; the new version answered 3222 times; now: ['new']
after the end: done | the log hasn't grown: 7
--- it fails often
rolled back: errors 39% against 1%
= rolled back; the new version answered 28 times; now: ['old']
--- a few more errors
wait: 28/100
wait: 39/100
wait: 60/100
wait: 85/100
rolled back: errors 4% against 1%
= rolled back; the new version answered 113 times; now: ['old']
--- slow
wait: 28/100
wait: 39/100
wait: 60/100
wait: 85/100
rolled back: 1.5 s against 1.0 s
= rolled back; the new version answered 113 times; now: ['old']
--- without the old group: done done
nobody yet: wait: 0/1000 wait: 0/1000 ['wait: 0/1000']
```
