Застосунок надсилає сповіщення через канали. Абстрактний `Channel` містить спільну логіку, а `EmailChannel` і `SmsChannel` доповнюють деталі. Напишіть:

- `Channel.send(message)`: якщо `validate(message.to)` не проходить, додайте до журналу `rejected <to>` і поверніть `false`. Інакше додайте до журналу `format(message)`, збільште статичний лічильник `Channel.sent` і поверніть `true`;
- `EmailChannel.validate`: щось на кшталт `name@domain.tld` (без пробілів, один `@`, крапка й щонайменше 2 літери в кінці);
- `SmsChannel.validate`: `+`, а за ним від 10 до 15 цифр;
- `format` в обох: `[<назва каналу>] <to>: <text>`. SMS, довше за приватний `#limit`, обрізають до `limit - 1` символів і додають `…`.

## Очікуваний результат

```text
true
false
true
false
[
  '[email] ann@contoso.com: Your order has shipped',
  'rejected not-an-email'
]
[ '[sms] +380501234567: Your code is 4812. …', 'rejected 0501234567' ]
Sent: 2
```
