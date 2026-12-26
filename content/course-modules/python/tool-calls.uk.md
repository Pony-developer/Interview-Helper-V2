Агент просить інструмент у форматі JSON. Перш ніж щось виконати, ваша програма перевіряє запит.

- `Call`, базовий клас, забороняє невідомі поля та обрізає пробіли довкола рядків (`str_strip_whitespace`);
- `Search`: `query` не порожній; `limit` від 1 до 20, типово 5;
- `Calculate`: `expression` може містити лише цифри, пробіли та `+ - * / ( ) .`, бо далі йде `eval`. На все інше кидайте `ValueError`;
- `Finish`: `answer`;
- `calls` — це `TypeAdapter` для об'єднання трьох моделей, які розрізняє поле `tool`;
- `run(text)` для першої помилки повертає `invalid: TYPE at PLACE`: її `type` і частини `loc`, з'єднані крапками, або `answer`, якщо `loc` порожній.

Такий фільтр зупиняє код, але не величезне обчислення: `9**9**9` усе одно пройде й ніколи не завершиться. Справжній калькулятор-інструмент потребує власного парсера або обмеження часу.

## Очікуваний результат

```text
searching for 'python asyncio', 3 results
2 * (3 + 4) = 14
done: It is 14.
invalid: string_too_short at search.query
invalid: less_than_equal at search.limit
invalid: value_error at calculate.expression
invalid: extra_forbidden at finish.note
invalid: union_tag_invalid at answer
invalid: union_tag_not_found at answer
invalid: json_invalid at answer
tool ['calculate', 'finish', 'search']
```
