Напишіть `createValidator(schema)`. Схема — об'єкт «поле → масив правил», а правило — функція `(value, allValues)`, яка повертає текст помилки або `null`. Перевірка повертає `{ valid, errors }`, де в `errors` — **перша** помилка кожного хибного поля.

Також напишіть правила `required`, `minLength(n)`, `pattern(re, message)` і `sameAs(field)`. Усі, крім `required`, вважають порожнє значення прийнятним.

## Очікуваний вивід

```text
{ valid: true, errors: {} }
{
  valid: false,
  errors: {
    email: 'required',
    password: 'at least 6 characters',
    repeat: 'must match password',
    phone: 'digits only'
  }
}
{ valid: false, errors: { email: 'bad email', password: 'required' } }
```
