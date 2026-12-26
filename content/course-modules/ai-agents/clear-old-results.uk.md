Звільніть історію агента від старих результатів інструментів, але так, щоб не зламати розмову і щоб це не коштувало більше, ніж заощадило.

`mark(call)` повертає позначку для очищеного результату: `[cleared: read {"path": "plan.md"}; call it again if you need it]`. Аргументи — це JSON із відсортованими ключами та `ensure_ascii=False`.

`clear(messages, keep, at_least)` повертає пару: нові повідомлення і скільки символів звільнено.

- Результати рахуються через усю історію, по порядку. Останніх `keep` не чіпайте.
- Результатів інструментів із `KEEP_ALWAYS` теж не чіпайте: їх не можна отримати знову. Але серед останніх `keep` вони рахуються.
- Не чіпайте результату, якщо позначка не коротша за його вміст. Це також означає, що вже очищене не чиститься вдруге.
- Замінюється лише `content`. Блок, його `tool_use_id` та `is_error`, порядок і самі виклики лишаються, інакше провайдер відхилить запит.
- Якщо разом звільнилося б менше за `at_least` символів, нічого не змінюйте: поверніть повідомлення й 0. Мала економія не варта втраченого кешу.
- Не змінюйте отриманих повідомлень: для зміненого створюйте нові словники.

Остання перевірка програє запуск на 40 кроків і рахує його ціну за простим правилом: частина запиту, що збігається з попереднім, коштує десяту частину. Подивіться, як очищення на кожному кроці програє рідкісному.

## Очікуваний результат

```text
[cleared: search {"city": "Київ", "text": "зала"}; call it again if you need it]
freed: 2155
   [cleared: read {"path": "plan.md"}; call it again if you need 
   The budget is 8000 UAH, no more. The budget is 8000 UAH, no mo
   ok
   [cleared: search {"city": "Київ", "text": "зала"}; call it aga
   no file no file no file no file no file no file no file no fil
   the budget the budget the budget the budget the budget the bud
the history is untouched: True | messages: 13 | errors: [False, False, False, False, True, False]
the calls are in place: True
once more: 0 | too little: 0 | keep everything: 0
keep nothing: True
never: 289,668 | at every step: 314,397 | every 10 steps: 205,223
```
