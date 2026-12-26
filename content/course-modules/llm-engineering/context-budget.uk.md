Запит складається з кількох частин, і всі разом вони не завжди вміщаються у вікно. Вирішуйте в коді, що до нього потрапить, а не дізнавайтеся про це з помилки.

- `cut_text(text, limit)` лишає текст, який вміщається, без змін. Інакше зберігає якнайбільше цілих слів від початку й додає `MARK`; результат разом із позначкою займає щонайбільше `limit` токенів. Якщо не вміщається жодне слово, повертає порожній рядок;
- `fit(parts, window, answer)` спершу відкладає `answer` токенів для відповіді. Частини з пріоритетом 1 потрапляють завжди й повністю. Якщо вони не вміщаються, підніміть `ValueError("the required parts need 39 tokens, there are 20")`;
- решта частин ідуть за пріоритетом, однакові — у своєму порядку. Частина, що вміщається, потрапляє повністю; частину з `cut=True` скорочують до того, що лишилося; інші відкидають. Менша частина може вміститися й після великої, яка не вмістилася;
- вибрані частини повертаються **у початковому порядку** разом з іменами відкинутих. Отриманих частин не змінюйте.

`count_tokens` рахує байти, а українська літера займає два, тож перевірки показують і те, як мова впливає на бюджет. `replace(part, text=...)` робить копію незмінного dataclass з іншим текстом.

## Очікуваний результат

```text
'one two […]' 'one two three' ''
Ukrainian: 14 words | English: 25 words in 40 tokens
1000: ['system', 'rules', 'history', 'order', 'question'] dropped [], 387 of 950
400: ['system', 'rules', 'history', 'order', 'question'] dropped [], 350 of 350
250: ['system', 'rules', 'history', 'order', 'question'] dropped [], 198 of 200
160: ['system', 'history', 'order', 'question'] dropped ['rules'], 109 of 110
90: ['system', 'question'] dropped ['rules', 'history', 'order'], 39 of 40
shortened: The customer asked about a del ... o Lviv. The […]
the parts themselves haven't changed: True
a small one may fit after a big one: ['must', 'small']
ValueError: the required parts need 39 tokens, there are 20
```
