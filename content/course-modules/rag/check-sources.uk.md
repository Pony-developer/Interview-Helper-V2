Модель відповідає з позначками: «The money comes back within 5 days [2].» Перевірте кожне речення, перш ніж показати відповідь. Функції для поділу й пошуку позначок готові.

**`supported(sentence, text)`** істинна, якщо всі `numbers` речення є в тексті, і там є щонайменше половина його `long_words`.

**`check(answer, passages)`** повертає `Review`. Якщо модель чесно відповіла `NOT_FOUND`, перевіряти нічого. Інакше для кожного речення:

1. кожна позначка без уривка — це проблема `no such source 7: …`, і з тексту її прибирають. Уривки нумеруються від 1;
2. речення зовсім без позначок — проблема `no source: …`;
3. речення, у якого не лишилося наявних джерел, не показується;
4. якщо тексти всіх його джерел разом його не підтверджують, це проблема `not confirmed: …`, і речення не показується;
5. решта показується. Пронумеруйте джерела заново в порядку появи в показаному тексті: користувач не має бачити `[2]` без `[1]`. Позначки стоять перед крапкою: `… 5 days [1].`

У проблемах пишіть речення без позначок (`bare`). `sources` — пари (новий номер, адреса). Якщо нічого не лишилося, текст — `NOT_FOUND`.

Це груба перевірка: змісту вона не розуміє. Але неправильне число повз неї не пройде.

## Очікуваний результат

```text
True False False
The money comes back within 5 days [1]. A clean lamp can be returned within 14 days [2]. The money goes to the card [1].
   sources: [(1, 'rules.md#money'), (2, 'rules.md#returns')]
The box isn't necessary [1].
   sources: [(1, 'rules.md#returns')]
   ! not confirmed: A lamp can be returned within 30 days.
   ! no source: We wish you a nice day.
Courier delivery is free from 2000 UAH [1].
   sources: [(1, 'price.md')]
   ! no such source 7: Courier delivery is free from 2000 UAH.
   ! no such source 9: The warranty lasts 24 months.
The lamp can be returned, and the money comes back within 5 days [1][2].
   sources: [(1, 'rules.md#returns'), (2, 'rules.md#money')]
The documents don't say.
   sources: []
   ! not confirmed: Lamps are returned within 30 days.
   ! no source: We love our customers.
The documents don't say.
   sources: []
```
