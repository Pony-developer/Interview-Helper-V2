Сервісу цін потрібні логування, кешування та повтори, але без захаращення методів. Клас уже задекоровано; напишіть декоратори (стандартні декоратори TypeScript 5, вигляду `(value, context)`):

- `@service(name)`: фабрика декоратора класу. Зберігає клас у `registry` під назвою `name` і друкує `registered <ClassName> as "<name>"`;
- `@log`: друкує `→ <method>(<аргументи через ", ">)` перед викликом і `← <method> = <result>` після нього;
- `@memoize`: кешує результати за JSON аргументів, **окремо для кожного екземпляра** (`WeakMap` із ключем `this` пасує добре), тож другий виклик `price("PRO", 2)` не виконує метод знову;
- `@retry(times)`: для асинхронних методів. У разі збою друкує `<method>: <повідомлення помилки>, retry <n> of <times>` і пробує ще раз; після `times` повторів знову кидає останню помилку.

Зверніть увагу на порядок на `price`: `@log` стоїть над `@memoize`, тож лог з'являється на кожен виклик, а `calls` зростає лише тоді, коли в кеші немає результату.

## Очікуваний результат

```text
registered PricingService as "pricing"
→ price(PRO, 2)
← price = 200
200
→ price(PRO, 2)
← price = 200
200
→ price(STD, 3)
← price = 120
120 2
→ price(PRO, 2)
← price = 200
1
sync: timeout, retry 1 of 2
sync: timeout, retry 2 of 2
synced
sync: timeout, retry 1 of 2
sync: timeout, retry 2 of 2
gave up: timeout 2
[ 'pricing' ]
```
