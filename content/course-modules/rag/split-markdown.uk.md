Поділіть документ за його власною структурою. Заголовок — рядок з одного або кількох `#` і пробілу; код стоїть між рядками `~~~`, і там `#` — не заголовок.

**`sections(text)`**: пари (шлях, текст) по порядку. Шлях — заголовки над текстом, з'єднані ` > `: заголовок певного рівня прибирає ті, що мають такий самий або глибший рівень. До першого заголовка шлях порожній. Розділи без тексту пропускайте.

**`blocks(text)`**: абзаци, розділені порожніми рядками. Таблиця — це окремий блок. Код теж один блок, навіть із порожніми рядками всередині.

**`split(text, source, limit)`**: фрагменти з `id` вигляду `rules.md#0`, з наскрізною нумерацією в документі.

1. блок, довший за `limit` слів, ділиться: **таблиця** — за рядками, з повторенням двох рядків шапки в кожній частині (вони теж рахуються); **абзац** — за реченнями (після `.`, `!` чи `?` і пробілу); **код** не ділиться, навіть якщо він задовгий;
2. сусідні рядки, речення й блоки з'єднуються, доки в результаті щонайбільше `limit` слів: рядки — перенесенням рядка, речення — пробілом, блоки — порожнім рядком;
3. текст із різних розділів ніколи не потрапляє в один фрагмент.

`size` уже готова. Речення чи рядок, довші за ліміт, лишаються як є.

## Очікуваний результат

```text
['', 'Returns', 'Returns > Money', 'Lamps', 'Lamps > Returns']
[38, 11]
[rules.md#0]  (6)
   The rules of the shop Lampa.
[rules.md#1] Returns (16)
   A lamp can be returned within 14 days. It must be clean. The box isn't necessary.
[rules.md#2] Returns > Money (18)
   The money comes back to the card.
   
   It takes up to 5 days. A bank may be slower.
[rules.md#3] Lamps (22)
   | lamp | bulb | power |
   | --- | --- | --- |
   | Aurora | E27 | 60 W |
[rules.md#4] Lamps (22)
   | lamp | bulb | power |
   | --- | --- | --- |
   | Luna | E14 | 40 W |
[rules.md#5] Lamps (22)
   | lamp | bulb | power |
   | --- | --- | --- |
   | Sol | GU10 | 7 W |
[rules.md#6] Lamps (11)
   ~~~
   # this isn't a heading
   
   lamp.connect(address="192.168.0.7", password="write yours here")
   ~~~
[rules.md#7] Lamps > Returns (2)
   See above.
---
12 [6, 12, 4, 7, 11, 22, 22, 22, 11, 2]
1000 [6, 16, 18, 49, 2]
the sentences stay whole: ['One two three four.', 'Five six seven. Eight nine.']
for the search: 'Returns > Money\nThe money comes back to the card.\n\nIt takes up to 5 days. A bank may be slower.'
```
