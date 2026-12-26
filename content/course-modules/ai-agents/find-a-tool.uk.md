Агент має доступ до десятків інструментів, і всі їхні описи в запит не влазять. Зробіть набір, у якому одразу видно лише основні, а решту знаходять за потреби.

`words(text)` повертає список слів: малими літерами, лише літери й цифри (`calendar_create` — це два слова), без `STOP`. У слів, довших за три літери, відкидайте кінцеве `s`, щоб `invoices` знаходило `invoice`.

`Toolbox(tools, always)` отримує список `Tool` і назви тих, що видимі завжди.

- `visible()` повертає назви, чиї описи йдуть у запит: спершу завжди видимі, у заданому порядку, потім завантажені, **у порядку завантаження**. Нові лише дописуються в кінець, тож початок запиту лишається тим самим і береться з кешу.
- `find(query, limit=3)` шукає серед ще не видимих. Оцінка інструмента — це сума ваг **різних** слів запиту, які в ньому трапляються: слово з назви дає `2 * вага`, слово лише з опису — `вага`. Вага слова — `log(1 + N / n)`, де `N` — кількість усіх інструментів (і видимих теж), а `n` — у скількох із них є це слово: рідкісне слово каже більше за поширене. Інструменти з нульовою оцінкою не повертаються. Порядок — за оцінкою, а за рівних — за назвою. Знайдені стають завантаженими. Поверніть їхній список.
- `call(name, **args)`: якщо інструмент видимий, запустіть його. Якщо він існує, але не завантажений, не запускайте: модель не бачила його опису, тож аргументи вгадала. Завантажте його й киньте `ToolError`: `mail_send wasn't loaded; its description is available now, check the arguments and call it again`. Якщо такого немає, помилка — `there's no tool x; use find_tools`.
- `size()` — сумарна довжина описів видимих інструментів.

## Очікуваний результат

```text
['find', 'invoice', 'client', 'calendar', 'create', '2027', 'bus']
['calendar_search', 'mail_search'] 82
invoices: ['invoice_search', 'invoice_create']
a rare word wins: ['hall_price']
nothing: [] []
the visible ones aren't returned: ['calendar_create', 'calendar_delete']
['calendar_search', 'mail_search', 'invoice_search', 'invoice_create', 'hall_price', 'calendar_create', 'calendar_delete'] of 10
a repeated search adds nothing: True True
mail_search {'word': 'hall'}
error: mail_send wasn't loaded; its description is available now, check the arguments and call it again
mail_send {'to': 'band@example.com', 'text': 'Hi'}
error: there's no tool mail_delete; use find_tools
['mail_search', 'mail_send'] 42 -> 79 | all of them: 374
```
