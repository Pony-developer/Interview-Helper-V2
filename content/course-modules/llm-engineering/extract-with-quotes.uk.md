Видобудьте факти з листа так, щоб кожен був підтверджений текстом, а непідтверджене йшло до людини.

Модель відповідає у JSON: `{"order": {"value": "1042", "quote": "order #1042"}, ...}`.

`find_problems(found, source, fields)` перевіряє кожне поле з `fields` (його назву й функцію, що шукає значення в цитаті) і повертає першу проблему кожного:

- `the field is missing`: такого поля немає або це не об'єкт із ключем `value`;
- `value` дорівнює `None`: це чесне «у документі немає», тож проблеми немає;
- `there's no quote`;
- `the document has no such text: …` із цитатою. Порівнюйте тексти після `normal`;
- `the quote doesn't contain …` зі значенням.

`extract(source, fields, model, attempts)`:

1. спершу кожне поле має проблему `needed`;
2. запитайте `model(prompt(source, problems))`. Якщо відповідь — не JSON, спробу витрачено, а проблеми лишаються ті самі;
3. збережіть підтверджені значення й далі питайте **лише про поля з проблемами**. Підтверджених полів не змінюйте, навіть якщо модель надішле їх знову;
4. зупиніться, коли не лишилося проблем або спроб. Поля з проблемами отримують значення `None` і потрапляють у `review`.

У перевірках третя відповідь моделі намагається замінити підтверджений номер замовлення: не дозвольте цього.

## Очікуваний результат

```text
{'phone': 'the field is missing'}
{'order': "the quote doesn't contain 1024", 'total': 'the document has no such text: I paid 1250.50', 'product': 'the field is missing', 'customer': "there's no quote"}
Result(values={'order': '1042', 'total': 1250.5, 'product': 'Aurora', 'customer': 'Olha Koval', 'phone': None}, review=[], asked=3)
the second request:
- customer: the document has no such text: Olga Koval
- phone: the document has no such text: call me
the third:
- customer: the document has no such text: Olga Koval
- phone: the document has no such text: call me
Result(values={'order': '1042', 'total': None}, review=['total'], asked=2)
```
