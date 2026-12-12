Логіку форми найлегше тестувати, коли це чиста функція. Напишіть `opportunityRules(values)`, яка отримує значення форми й повертає **рішення**: `{ required: [...], disabled: [...], notifications: [...] }`. Обробник лише застосовуватиме їх.

- `estimatedvalue` понад 100 000 робить обов'язковим `approvername`;
- якщо `statuscode` — `"won"` або `"lost"`, поля `estimatedvalue` і `closedate` вимкнено;
- якщо `closedate` (ISO-рядок `YYYY-MM-DD`) раніша за `today`, а статус — `"open"`, додайте сповіщення `"The close date has passed"`;
- якщо знижка `discountpercentage` понад 30, додайте `"A discount over 30% needs a manager"`;
- списки відсортовано за абеткою.

Дати у форматі ISO можна порівнювати як рядки.

## Очікуваний вивід

```text
{
  required: [ 'approvername' ],
  disabled: [],
  notifications: [ 'A discount over 30% needs a manager', 'The close date has passed' ]
}
{
  required: [],
  disabled: [ 'closedate', 'estimatedvalue' ],
  notifications: []
}
{ required: [], disabled: [], notifications: [] }
{
  required: [],
  disabled: [ 'closedate', 'estimatedvalue' ],
  notifications: [ 'A discount over 30% needs a manager' ]
}
```
