Інтерв'юер дає вам експортоване рішення й питає: «Ви пустили б його в продакшн?» Перетворіть чек-лист із попереднього слайда на код. `audit(solution)` повертає масив знахідок `{ severity, item, problem }`:

| Де | Що не так | severity | item | problem |
| --- | --- | --- | --- | --- |
| `roles` | `Delete` з глибиною `Organization` | `medium` | роль | `can delete every <table>` |
| `webResources` | виклик `eval(` | `high` | файл | `runs text as code` |
| `webResources` | присвоєння в `.innerHTML` | `high` | файл | `writes data as HTML` |
| `pluginSteps` | виконується як `System` і не перевіряє, хто викликав | `high` | крок | `runs as System without checking the caller` |
| `tablePermissions` | область `Global` для `Anonymous Users` | `high` | таблиця | `is open to anonymous visitors` |
| `environmentVariables` | назва містить `password`, `secret`, `key` чи `token` (у будь-якому регістрі), але тип не `Secret` | `medium` | змінна | `looks like a secret but is stored as plain text` |

Перевіряйте в порядку таблиці. Потім поставте знахідки `high` перед `medium`, а всередині кожної групи збережіть порядок.

Такий інструмент знаходить лише очевидні проблеми. На співбесіді скажіть, чого він не бачить: бізнес-правил, хибних даних у правильному полі, потоку, що надсилає забагато.

## Очікуваний вивід

```text
[high] cs_banner.js: writes data as HTML
[high] cs_rules.js: runs text as code
[high] CloseDeal: runs as System without checking the caller
[high] incident: is open to anonymous visitors
[medium] Sales Rep: can delete every opportunity
[medium] cs_ErpPassword: looks like a secret but is stored as plain text
Release: blocked
Empty solution: 0 finding(s)
```
