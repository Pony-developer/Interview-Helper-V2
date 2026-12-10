Напишіть дві функції:

- `wrap(message, fn)` викликає `fn` і повертає результат. Якщо `fn` кидає помилку, киньте нову `Error(message)`, у якої `cause` — вихідна помилка;
- `explain(error)` повертає всі повідомлення ланцюжка через `" <- "`, від зовнішнього до першопричини. Причина може не бути `Error`: тоді візьміть `String(cause)`.

## Очікуваний вивід

```text
app failed <- config failed <- file not found
42
strange <- a string
```
