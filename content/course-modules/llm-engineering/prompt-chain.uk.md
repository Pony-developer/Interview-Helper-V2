Напишіть виконавця ланцюжка промптів. Кожен крок має назву, функцію, що складає промпт зі стану, функцію, що читає відповідь, перевірку та умову.

`run(steps, state, model, attempts=2)` проходить кроки по черзі:

- якщо `step.when(state)` хибне, значення кроку — `None`, модель не питають, а трасування отримує `(name, 0, "skipped")`;
- інакше запитайте `model(prompt)`, прочитайте відповідь через `step.parse` і перевірте через `step.check(value, state)`. `ValueError` під час читання — це проблема `can't read the answer: …` із текстом помилки;
- після кожної спроби трасування отримує `(name, номер спроби, "ok" або проблема)`;
- якщо є проблема, спробуйте ще раз із `with_problem(prompt, reply, problem)`. Завжди будуйте його з **першого** промпта кроку, щоб старі помилки не накопичувалися;
- після останньої спроби підніміть `StepError("facts: the letter has no order 8")` і не переходьте до наступних кроків;
- значення зберігається у стані під назвою кроку, і його бачать наступні кроки. Отриманого словника не змінюйте.

Поверніть стан і трасування. У справжньому застосунку саме на нього ви подивитеся першим, коли клієнт поскаржиться.

## Очікуваний результат

```text
{'order': 1042, 'angry': True} | We're sorry about order 1042. | We're sorry. Order 1042 comes on Monday.
[('facts', 1, 'ok'), ('apology', 1, 'ok'), ('reply', 1, 'ok')]
the first state is untouched: ['letter']
('facts', 1, "can't read the answer: Expecting value: line 1 column 1 (char 0)")
('facts', 2, 'the letter has no order 1024')
('facts', 3, 'ok')
('apology', 0, 'skipped')
('reply', 1, '20 words, at most 12 are allowed')
('reply', 2, 'ok')
skipped: None | reply: Order 1042 comes on Monday.
Facts from the letter as JSON: Order 1042 is late AGAIN!

<previous_answer>
{"order": 1024}
</previous_answer>
<problem>
the letter has no order 1024
</problem>
Fix the problem and answer again.
StepError: facts: the letter has no order 8 | replies left: 1
```
