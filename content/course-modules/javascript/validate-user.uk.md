Напишіть клас `ValidationError` (успадковує `Error`, має правильне `name` і поле `field`) та функцію `validateUser(user)`:

- `name` має бути непорожнім рядком, інакше поле `name`, повідомлення `"required"`;
- `age` має бути цілим від 0 до 150, інакше поле `age`, повідомлення `"out of range"`;
- якщо все гаразд, повертає `user`.

Потім напишіть `tryValidate(user)`, яка повертає `"ok"` або `"<поле>: <повідомлення>"`, а **будь-яку іншу** помилку пропускає далі.

## Очікуваний вивід

```text
ok
name: required
age: out of range
passed through: TypeError
ValidationError f m true
```
