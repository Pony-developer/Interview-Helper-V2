Write `query(rows)`, a small SQL over an array of objects. All the methods except the last can be chained in any order, and nothing is calculated until `run()`:

- `where(fn)`: several conditions are joined with "and";
- `select(...fields)`;
- `orderBy(field, direction = "asc")`: several calls give second and third criteria;
- `limit(n)`;
- `groupBy(field, aggregates)`: rows become `{ [field]: value, ...aggregates }`, where an aggregate is a function of the group's rows;
- `run()`: an array. The order of actions: where → groupBy → orderBy → limit → select. The original array doesn't change.

## Expected output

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
