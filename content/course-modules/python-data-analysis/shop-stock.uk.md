Попрацюйте з таблицею товарів, рядки якої мають мітки від 101 до 106.

- `available(df, limit)`: товари з ціною до `limit` включно, які **є** на складі, спершу найдешевші;
- `second_row_name(df)`: назва в другому за позицією рядку;
- `price_of(df, label)`: ціна в рядку з такою міткою, як звичайний `float`;
- `raise_prices(df, category, percent)`: нова таблиця, де ціни однієї категорії вищі на `percent` відсотків, округлені до 2 знаків. Передана таблиця не має змінитися;
- `with_value(df)`: таблиця з двома стовпцями, `name` і `value = price · stock`. Лишіть тільки рядки зі значенням понад 0, відсортуйте від найбільшого й пронумеруйте рядки від 0.

## Очікуваний результат

```text
cheap and available: ['Mug', 'Shelf']
second row: Lamp | row 104: 80.0
[264.0, 35.0, 132.0, 88.0, 9.0, 60.0]
the original is untouched: [240.0, 35.0, 120.0, 80.0, 9.0, 60.0]
    name   value
0  Chair  1440.0
1   Desk   720.0
2  Shelf   400.0
3    Mug   360.0
columns of the original: ['name', 'category', 'price', 'stock']
```
