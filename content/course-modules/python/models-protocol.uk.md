Застосунок не має залежати від одного постачальника: якщо модель не відповідає, спитайте наступну.

1. Перетворіть `Model` на протокол, який може перевірити `isinstance`, з атрибутом `name: str` і методом `complete(prompt: str) -> str`. Класи в перевірках його не успадковують.
2. Напишіть `first_answer(models, prompt)`: питайте моделі по черзі й поверніть `Answer` від першої, що дала текст. Пропустіть модель, яка кидає `TimeoutError` або повертає самі пробіли. Якщо ніхто не відповів, поверніть `Failure` з назвами випробуваних моделей. Анотуйте аргументи й результат.
3. Напишіть `describe(result)`. Два класи розрізняє поле `kind`.

## Очікуваний результат

```text
True False False
Answer(kind='answer', model='echo', text='You said: Hi')
Failure(kind='failure', tried=['broken', 'silent'])
Failure(kind='failure', tried=[])
echo: You said: Hi
nobody answered, tried: broken
True str
[['kind', 'model', 'text'], ['kind', 'tried']]
```
