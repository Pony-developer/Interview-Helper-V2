Напишіть функцію `typeName(value)`, яка виправляє слабкі місця `typeof`:

- для `null` повертає `"null"`;
- для масивів — `"array"`;
- для `NaN` — `"nan"`;
- для решти — те саме, що й `typeof`.

## Очікуваний вивід

```text
null
array
nan
number
string
undefined
object
function
bigint
string
```
