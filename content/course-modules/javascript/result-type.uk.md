Напишіть `ok(value)` і `fail(error)`, які повертають об'єкти з методами:

- `map(fn)`: змінює значення; невдача проходить без змін;
- `then2(fn)`: `fn` повертає новий результат (`ok` або `fail`);
- `or(fallback)`: значення або `fallback` для невдачі;
- `match({ ok, fail })`: викликає відповідну функцію й повертає її результат.

А також `all(results)`: `ok` з масивом значень або **першу** невдачу. Потім допишіть `register` без жодного `if` усередині.

## Очікуваний вивід

```text
welcome, Ann (30)
error: only for adults
error: age must be a whole number
error: name is required
20 0
false []
```
