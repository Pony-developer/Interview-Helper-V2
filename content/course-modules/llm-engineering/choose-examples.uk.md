У вас є бібліотека листів із категоріями, а в промпті місце лише для кількох. Вибирайте їх окремо для кожного питання.

`choose(question, library, count, budget)` повертає щонайбільше `count` прикладів:

1. упорядкуйте приклади за `similarity` до питання, найсхожіші спершу; однакові зберігають порядок бібліотеки;
2. спершу візьміть найсхожіший приклад **кожної категорії**, щоб модель бачила всі варіанти, а потім решту за схожістю;
3. приклад, який не вміщається в залишок `budget` (його ціна — `size(example)`), пропустіть, але наступні все одно пробуйте;
4. пропустіть саме питання: приклад із таким самим текстом, незалежно від регістру й зайвих пробілів, підказав би моделі відповідь;
5. поверніть вибрані так, щоб **найсхожіший був останнім**, поруч із питанням.

Останній рядок порівнює два підходи на простій «моделі», яка повторює категорію найближчого прикладу: чотири сталі приклади для всіх і чотири, вибрані для кожного питання.

## Очікуваний результат

```text
four:
  other    Thank you, everything is great!
  delivery Where is my parcel now?
  product  How bright is the lamp?
  refund   I want my money back for the lamp
six:
  other    Thank you, everything is great!
  delivery My parcel was sent a week ago and is still not here
  delivery Where is my parcel now?
  product  How bright is the lamp?
  refund   The lamp is broken, return the money
  refund   I want my money back for the lamp
a small budget:
  delivery Where is my parcel now?
  product  How bright is the lamp?
  refund   I want my money back for the lamp
two, although there are four labels:
  delivery Where is my parcel now?
  refund   I want my money back for the lamp
the test question isn't its own example: True
no library: [] | the library is untouched: Where is my parcel now?
the same four for all: 3 of 5 | chosen for each: 5 of 5
```
