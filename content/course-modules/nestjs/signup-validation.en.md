The sign-up API accepts any JSON today. Protect it with validation:

- add class-validator rules to the DTOs: `email` must be an email; `password` a string of at least 8 characters; `name` a non-empty string of at most 40 characters; `age` optional, an integer of at least 18; `address` optional and validated as an `AddressDto` (a non-empty `city` and a `zip` of exactly five digits);
- `UpdateUserDto`: every field of `CreateUserDto` **except** `password`, all optional. Derive it with the mapped types instead of copying the fields;
- `PositiveIntPipe` returns the parameter as a number, or throws a `400` with the message `<parameter name> must be a positive integer` (the name is in `metadata.data`);
- in `setupApp`, register a global `ValidationPipe` that rejects unknown fields and gives handlers real DTO instances.

Several rules on one property report all their failures; the order of messages in the expected output follows class-validator.

## Expected output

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
