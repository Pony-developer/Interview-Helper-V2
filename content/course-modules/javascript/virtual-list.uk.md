Список із `count` рядків заввишки `rowHeight` показано в області заввишки `viewport`, прокрученій на `scrollTop`. Напишіть `visibleRange({ count, rowHeight, viewport, scrollTop, overscan = 2 })`, яка повертає:

- `start` і `end`: індекс першого рядка, який треба малювати, і наступний після останнього (`end` не входить), із запасом `overscan` рядків з обох боків, але в межах `0 … count`;
- `top`: порожнє місце над першим намальованим рядком, у пікселях;
- `bottom`: порожнє місце під останнім намальованим рядком.

`scrollTop` може виходити за кінець (швидке прокручування), а `count` може бути 0.

## Очікуваний вивід

```text
0 { start: 0, end: 12, top: 0, bottom: 299640 }
15 { start: 0, end: 13, top: 0, bottom: 299610 }
1000 { start: 31, end: 46, top: 930, bottom: 298620 }
299700 { start: 9988, end: 10000, top: 299640, bottom: 0 }
999999 { start: 9997, end: 10000, top: 299910, bottom: 0 }
{ start: 0, end: 5, top: 0, bottom: 0 }
{ start: 0, end: 0, top: 0, bottom: 0 }
```
