An app sends notifications through channels. The abstract `Channel` holds the shared logic; `EmailChannel` and `SmsChannel` fill in the details. Write:

- `Channel.send(message)`: if `validate(message.to)` fails, add `rejected <to>` to the log and return `false`. Otherwise add `format(message)` to the log, increase the static counter `Channel.sent` and return `true`;
- `EmailChannel.validate`: something like `name@domain.tld` (no spaces, one `@`, a dot and at least 2 letters at the end);
- `SmsChannel.validate`: `+` followed by 10 to 15 digits;
- `format` in both: `[<channel name>] <to>: <text>`. An SMS longer than the private `#limit` is cut to `limit - 1` characters plus `…`.

## Expected output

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
