Напишіть `query(rows)` — маленький SQL над масивом об'єктів. Усі методи, крім останнього, з'єднуються в ланцюжок у будь-якому порядку, і нічого не обчислюється до `run()`:

- `where(fn)`: кілька умов поєднуються через «і»;
- `select(...fields)`;
- `orderBy(field, direction = "asc")`: кілька викликів дають другий і третій критерії;
- `limit(n)`;
- `groupBy(field, aggregates)`: рядки стають `{ [field]: значення, ...агрегати }`, де агрегат — функція від рядків групи;
- `run()`: масив. Порядок дій: where → groupBy → orderBy → limit → select. Вихідний масив не змінюється.

## Очікуваний вивід

```text
[
  { name: 'Eva', pay: 90 },
  { name: 'Bob', pay: 70 },
  { name: 'Ivo', pay: 70 }
]
[ { name: 'Ann' }, { name: 'Eva' } ]
[
  { city: 'Odesa', people: 2, total: 240 },
  { city: 'Lviv', people: 2, total: 140 },
  { city: 'Kyiv', people: 2, total: 140 }
]
AnnBobEvaIvoLiaMax
```
