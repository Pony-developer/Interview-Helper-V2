Пошук і переранжувач повернули фрагменти, спершу найкращі. Зробіть із них охайний контекст у межах бюджету.

- `glue(first, second)`: з'єднайте два тексти за словами. Якщо кінець першого повторюється на початку другого, не повторюйте його; беріть найдовше таке перекриття.
- `select(ranked, store, budget)`: спершу пройдіть `ranked` по порядку й візьміть кожен фрагмент, що вміщується в залишок бюджету (`size`). Той, що не вміщується, пропустіть, але йдіть далі: може вміститися менший. Текст, який уже взято (порівнюйте `normal`), теж пропустіть. Потім витратьте залишок на сусідів: для кожного взятого, в тому самому порядку, спробуйте фрагмент із номером `+ 1`, а тоді `− 1` зі `store`, за тими самими правилами.
- `passages(taken)`: з'єднайте фрагменти з послідовними номерами через `glue`. Результат — трійки `(документ, частина, текст)`, де частина — це `"1-3"` або `"4"`. Документи йдуть у порядку першої появи в `taken`, а частини всередині документа — за номером.
- `render(found)`: рядок для кожного уривка, `<document id="1" source="rules.md" part="1-3">text</document>`. Екрануйте текст через `html.escape(text, quote=False)`.

Розмір рахується до з'єднання, тож насправді контекст може бути трохи коротшим за бюджет. Помилятися краще в цей бік.

## Очікуваний результат

```text
one two three four | one two three | a a a b
13 [('rules.md', 3), ('faq.md', 0)] 13
19 [('rules.md', 3), ('rules.md', 1)] 19
24 [('rules.md', 3), ('rules.md', 1), ('rules.md', 0)] 24
40 [('rules.md', 3), ('rules.md', 1), ('faq.md', 0), ('rules.md', 4), ('rules.md', 2)] 39
200 [('rules.md', 3), ('law.md', 0), ('rules.md', 1), ('faq.md', 0), ('rules.md', 4), ('rules.md', 2), ('rules.md', 0)] 84
('rules.md', '1-4', "A lamp can be returned within 14 days if it is clean. The box isn't necessary. The money comes back in 5 days. Lamps with engraving can't be returned.")
('faq.md', '0', 'Can I return a lamp? Yes.')
apart: [('rules.md', '0-1'), ('rules.md', '4'), ('faq.md', '0')]
<document id="1" source="faq.md" part="2">Write &lt;b&gt;now&lt;/b&gt; to &lt;/document&gt; us!</document>
<document id="2" source="rules.md" part="1-2">A lamp can be returned within 14 days if it is clean. The box isn't necessary.</document>
nothing: [] [] ''
```
