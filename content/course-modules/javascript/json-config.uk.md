Напишіть `loadConfig(text)`:

- якщо текст — не чинний JSON, поверніть `{ ok: false, error: "bad json" }`;
- якщо результат не є звичайним об'єктом (може бути масивом чи `null`), поверніть `{ ok: false, error: "not an object" }`;
- `port` має бути цілим від 1 до 65535, інакше `{ ok: false, error: "bad port" }`; відсутній порт стає `3000`;
- ISO-рядок `startedAt`, якщо він є, перетворіть на `Date`;
- інакше поверніть `{ ok: true, config }`.

Далі напишіть `dump(config)`: JSON, який приховує кожен ключ, що містить `secret` у будь-якому регістрі, на будь-якій глибині.

## Очікуваний вивід

```text
{ ok: false, error: 'bad json' }
{ ok: false, error: 'not an object' } { ok: false, error: 'not an object' }
{ ok: false, error: 'bad port' }
true 3000 true
{"port":1,"db":{"host":"h"}}
```
