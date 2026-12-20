Реалізуйте утримання місць на концерті. `createVenue(seats)` повертає `hold`, `confirm` і `available`. Час `now` передається в секундах.

Місце **вільне** в момент `now`, якщо воно не заброньоване й не покрите непідтвердженим утриманням з `expiresAt > now`.

- `hold(user, wanted, now, ttl)`: **усе або нічого**. Якщо якесь із бажаних місць не вільне, поверніть `rejected <user>: <seat> not available` для першого такого місця (у порядку `wanted`) і нічого не утримуйте. Інакше створіть утримання з наступним id (`h1`, `h2`, … — рахуються лише успішні утримання), що спливає о `now + ttl`, і поверніть `<id>: <місця через ,> held for <user> until <expiresAt>`.
- `confirm(holdId, now)`, перевірки в такому порядку:
  - невідомий id → `<id>: unknown hold`;
  - уже підтверджено → `<id>: already confirmed`;
  - `expiresAt <= now` → `<id>: expired` (його місця знову вільні);
  - інакше позначте місця заброньованими й поверніть `<id>: booked <seats> for <user>`.
- `available(now)`: вільні місця в порядку зали.

Спливання не потребує задачі прибирання: утримання просто перестає враховуватися, щойно минув його час.

## Очікуваний вивід

```text
h1: A1,A2 held for ann until 300
rejected bob: A2 not available
h2: A3 held for bob until 320
h1: booked A1,A2 for ann
h2: expired
h3: A3,B1 held for cid until 701
rejected dan: A1 not available
h1: already confirmed
h9: unknown hold
available at 500: B2
available at 800: A3 B1 B2
```
