Pydantic створює JSON Schema, але провайдер приймає лише частину стандарту. Напишіть перетворювач.

`strict(schema)` повертає **нову** схему:

- кожен об'єкт отримує `additionalProperties: false`, а всі його властивості потрапляють у `required`;
- властивість, що була необов'язковою, тепер може бути `null`: `{"anyOf": [схема, {"type": "null"}]}`, якщо вона ще не дозволяє `null`;
- ключі з `LIMITS` зникають, а модель читає про них в описі: `How many pieces (minimum: 1)`. Порядок такий, як у `LIMITS`, роздільник — `; `. Без опису лишаються самі дужки: `(minimum: 1; maximum: 5)`;
- `default` і `title` зникають. Обережно: усередині `properties` ключі — це назви полів, і поле може називатися `title`;
- так само для вкладених схем: `$defs`, `items`, `anyOf`;
- об'єкт без `properties` — це словник із довільними ключами: підніміть `ValueError("free keys aren't supported: list them or use a list of pairs")`.

`parse(model, text)` виконує зворотний шлях. Для необов'язкового поля `null` у відповіді означає «не вказано», тож приберіть такий ключ, і Pydantic візьме типове значення. Якщо поле було обов'язковим, `null` лишається: або він там дозволений, або це помилка. Це працює й усередині списків та вкладених об'єктів; `$ref` має вигляд `#/$defs/Item`.

Межі перевіряє Pydantic після відповіді: терміновість 9 не пройде.

## Очікуваний результат

```text
problems before: 9 | after: []
the first schema is untouched: True
a field called title is still there: ['title', 'category', 'urgency', 'items', 'order', 'phone', 'language']
title: {"description": "In the customer's words (maxLength: 60)", "type": "string"}
urgency: {"description": "(minimum: 1; maximum: 5)", "type": "integer"}
order: {"anyOf": [{"type": "string"}, {"type": "null"}]}
language: {"anyOf": [{"type": "string"}, {"type": "null"}]}
count: {"anyOf": [{"description": "How many pieces (minimum: 1)", "type": "integer"}, {"type": "null"}]}
ValueError: free keys aren't supported: list them or use a list of pairs
title='The lamp is broken' category='refund' urgency=4 items=[Item(name='lamp', count=1)] order=None phone=None language='uk'
ValidationError: ('urgency',) Input should be less than or equal to 5
ValidationError: ('title',) Input should be a valid string
```
