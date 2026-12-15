Після сесії моделювання загроз команда має список загроз для свого рішення Dynamics 365. Напишіть `assess(threats)`, яка перетворює його на впорядкований реєстр ризиків: масив рядків для виводу.

- **Оцінка** (score) — це `likelihood × impact`. Якщо загрозу знижено (`mitigated`), її залишкова оцінка — половина від цього, округлена вгору (`Math.ceil`).
- **Рівень** (rating) за оцінкою: 15 і більше — `critical`, 10 і більше — `high`, 5 і більше — `medium`, решта — `low`.
- Сортуйте за оцінкою, від найбільшої; однакові оцінки — за `id`.
- Кожен рядок: `ID [rating] score title`, а для знижених загроз наприкінці ` (mitigated)`.
- Останній рядок: `Fix first: ` та id загроз, які **не** знижено й мають рівень `critical` або `high`, у порядку реєстру, через `, ` (або `nothing`).

## Очікуваний вивід

```text
T1 [critical] 20 Client secret of the integration committed to Git
T3 [high] 12 Stored XSS in an HTML web resource
T4 [high] 12 Plug-in trace log keeps passport numbers
T2 [medium] 8 Portal contact reads other customers' cases (mitigated)
T6 [low] 4 Admin deletes the audit log to hide changes
T5 [low] 3 Brute force against portal local login (mitigated)
Fix first: T1, T3, T4
```
