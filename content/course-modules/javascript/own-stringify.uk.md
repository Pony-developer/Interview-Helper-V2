Напишіть `stringify(value)`, яка дає те саме, що `JSON.stringify(value)`, для рядків, чисел, булевих, `null`, масивів, об'єктів, дат і об'єктів із `toJSON`. Пам'ятайте про `undefined`, функції та `NaN`. Циклічне посилання кидає `TypeError("circular")`; той самий об'єкт двічі, але **не** по колу, — це нормально.

Для екранування рядків можна взяти `JSON.stringify`, але лише для рядків.

## Очікуваний вивід

```text
true "a \"quoted\" text"
true [1,null,null,null,null]
true {"d":"1970-01-01T00:00:00.000Z","b":{"c":[true]},"x":{"s":1},"y":{"s":1}}
true {"custom":1}
true undefined
true 0
TypeError circular
```
