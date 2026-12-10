Напишіть `timeAgo(then, now)` для двох часових міток у мілісекундах:

| Різниця | Текст |
| --- | --- |
| менше хвилини | `just now` |
| менше години | `N minutes ago` |
| менше доби | `N hours ago` |
| менше 30 днів | `N days ago` |
| більше | дата у форматі `YYYY-MM-DD` (UTC) |

Округлюйте вниз. Одиниця пишеться без `s` (`1 minute ago`), але рівно один день — це `yesterday`. Мить у майбутньому дає `in the future`.

## Очікуваний вивід

```text
just now
just now
1 minute ago
59 minutes ago
1 hour ago
23 hours ago
yesterday
2 days ago
29 days ago
2026-04-20
in the future
```
