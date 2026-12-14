API реєстрації зараз приймає будь-який JSON. Захистіть його валідацією:

- додайте правила class-validator до DTO: `email` має бути email-адресою; `password` — рядком щонайменше з 8 символів; `name` — непорожнім рядком щонайбільше з 40 символів; `age` — необов'язковим цілим числом, не меншим за 18; `address` — необов'язковим і перевіреним як `AddressDto` (непорожнє `city` і `zip` рівно з п'яти цифр);
- `UpdateUserDto`: усі поля `CreateUserDto`, **крім** `password`, і всі необов'язкові. Виведіть його через відображені типи, а не копіюйте поля;
- `PositiveIntPipe` повертає параметр як число або кидає `400` з повідомленням `<ім'я параметра> must be a positive integer` (ім'я є в `metadata.data`);
- у `setupApp` зареєструйте глобальний `ValidationPipe`, який відхиляє невідомі поля й передає обробникам справжні екземпляри DTO.

Кілька правил на одній властивості повідомляють про всі свої порушення; порядок повідомлень в очікуваному результаті відповідає class-validator.

## Очікуваний результат

```text
GET /users -> 200 { limit: 10, count: 2 }
GET /users?limit=1 -> 200 { limit: 1, count: 1 }
POST valid -> 201 {
  isDto: true,
  user: {
    email: 'linus@example.com',
    name: 'Linus',
    age: 30,
    address: { city: 'Kyiv', zip: '01001' }
  }
}
POST invalid -> 400 {
  message: [
    'email must be an email',
    'password must be longer than or equal to 8 characters',
    'name should not be empty',
    'age must not be less than 18',
    'address.zip must match /^\\d{5}$/ regular expression'
  ],
  error: 'Bad Request',
  statusCode: 400
}
POST extra field -> 400 {
  message: [ 'property isAdmin should not exist' ],
  error: 'Bad Request',
  statusCode: 400
}
PATCH /users/1 -> 200 { id: 1, changes: { name: 'Ada L.' } }
PATCH password -> 400 {
  message: [ 'property password should not exist' ],
  error: 'Bad Request',
  statusCode: 400
}
PATCH /users/0 -> 400 {
  message: 'id must be a positive integer',
  error: 'Bad Request',
  statusCode: 400
}
```
