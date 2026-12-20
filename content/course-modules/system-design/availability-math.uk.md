Систему описано деревом. Лист має `name` і `availability` (наприклад, `0.999`). Група має `type` — `"series"` (запиту потрібні всі частини) або `"parallel"` (запит успішний, якщо працює хоч одна частина) — і `parts`.

Напишіть `report(system)`, де `system` — послідовна група, що повертає такі рядки:

- для кожної частини верхнього рівня: `<name>: <availability>`;
- `System: <availability>` для всього дерева;
- `Downtime per year: <minutes> min`: `(1 − availability) × 365 × 24 × 60`, округлене через `Math.round`;
- `Weakest link: <name>`: частина верхнього рівня з найнижчою доступністю (за рівності — перша).

Формули: послідовно `A1 × A2 × …`; паралельно `1 − (1 − A1) × (1 − A2) × …`. Виводьте доступність у відсотках із чотирма знаками після крапки: `(a * 100).toFixed(4) + "%"`.

## Очікуваний вивід

```text
dns: 99.9900%
load balancer pair: 99.9999%
app servers: 99.9999%
database: 99.9500%
System: 99.9398%
Downtime per year: 316 min
Weakest link: database
```
