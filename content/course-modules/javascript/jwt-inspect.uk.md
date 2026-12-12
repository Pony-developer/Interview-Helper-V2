Напишіть `inspect(token, now)` для фронтенду: вона не перевіряє підпису (це може лише сервер), але читає дані. `now` — у секундах.

- Токен має складатися з трьох частин через `.`; інакше поверніть `{ valid: false, reason: "malformed" }`. Те саме, якщо частина — не чинний base64url-JSON.
- base64url відрізняється від base64: `-` замість `+`, `_` замість `/`, без `=` наприкінці. Розкодовуйте як UTF-8.
- Якщо `alg` у заголовку — `none`, причина `"unsigned"`.
- Якщо `exp` (у секундах) не пізніший за `now`, причина `"expired"`; якщо `nbf` пізніший за `now` — `"not yet valid"`.
- Інакше `{ valid: true, user: sub, name, expiresIn }`, де `expiresIn` — скільки секунд лишилося.

`atob` дозволено.

## Очікуваний вивід

```text
{ valid: true, user: '42', name: 'Оля ✓', expiresIn: 600 }
{ valid: false, reason: 'expired' }
{ valid: false, reason: 'not yet valid' }
{ valid: false, reason: 'unsigned' }
{ valid: false, reason: 'malformed' }
{ valid: false, reason: 'malformed' }
```
