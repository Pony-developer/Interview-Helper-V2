Підготуйте таблицю з пропусками до навчання моделі так, щоб із тестового набору нічого не протекло.

- `gaps(df)`: таблиця, індекс якої — назва стовпця, зі стовпцями `missing` (скільки) та `share` (частка, округлена до 3 знаків). Лише стовпці з пропусками, спершу ті, де їх найбільше; за рівності — у порядку таблиці;
- `drop_unlabelled(df, target)`: лише рядки з відомою цільовою змінною;
- `GapFiller.fit(df)`: запам'ятайте медіани `age` та `income`, поверніть `self`;
- `GapFiller.transform(df)`: нова таблиця. Додайте стовпці `age_missing` та `income_missing` із 0 і 1, у такому порядку, потім заповніть числа медіанами **з `fit`**, а місто — значенням `"unknown"`.

Погляньте у виводі на тестову таблицю: її дохід 500 не вплинув на заповнювач.

## Очікуваний результат

```text
        missing  share
age           2  0.333
city          1  0.167
income        1  0.167
target        1  0.167
    age  city  income  target  age_missing  income_missing
0  25.0  Kyiv    30.0     0.0            0               0
1  31.0  Lviv    28.0     1.0            1               0
3  31.0  Kyiv    32.5     0.0            0               1
4  31.0  Lviv    35.0     1.0            1               0
5  60.0  Kyiv    70.0     1.0            0               0
    age     city  income  target  age_missing  income_missing
0  31.0  unknown    32.5       1            1               1
1  90.0    Odesa   500.0       0            0               0
originals keep their gaps: 5 3
```
