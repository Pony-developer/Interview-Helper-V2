Агент підтримки може читати й оновлювати звернення, повертати кошти й надсилати листи. Модель пропонує виклик, а вирішує ваш код. Напишіть `guard(call, user, context)`. Функція ніколи не дивиться на розмову, лише на факти:

- `call`: `{ tool, args }`;
- `user`: людина, для якої працює агент, з полями `name` і `privileges`;
- `context.untrusted`: агент уже прочитав текст, написаний кимось ззовні;
- `context.confirmed`: людина побачила саме цей виклик і схвалила його.

Глобальний об'єкт `tools` описує інструменти. Перевіряйте в такому порядку:

1. Інструмент не є власною властивістю `tools`: `blocked: unknown tool`. (`constructor` є в кожного об'єкта, тож самого `tools[name]` замало.)
2. Користувач не має привілею інструмента (`privilege`): `blocked: <name> has no <privilege>`.
3. Аргументу немає в `args` інструмента: `blocked: unexpected argument <argument>` (перший такий).
4. Для кожного запису в `limits`: аргумент не є числом, більшим за 0: `blocked: <argument> isn't a positive number`; він більший за обмеження: `blocked: <argument> over <limit>`.
5. Інструмент має `domains`, а частини `args.to` після останнього `@`, у нижньому регістрі, серед них немає: `blocked: recipient outside the company`.
6. `risk` інструмента — `high` або інструмент записує, а контекст недовірений, і виклик не підтверджено: `needs confirmation`.
7. Інакше: `allowed`.

Зверніть увагу: підтвердження перевіряється **останнім**. Людина, що надто швидко натиснула «Так», не може схвалити заборонене правилами.

## Очікуваний вивід

```text
Dana get_case: allowed
Dana update_case: allowed
Dana update_case: needs confirmation
Dana update_case: allowed
Bohdan update_case: blocked: Bohdan has no incident.write
Dana delete_account: blocked: unknown tool
Dana constructor: blocked: unknown tool
Dana update_case: blocked: unexpected argument ownerid
Dana issue_refund: needs confirmation
Dana issue_refund: allowed
Dana issue_refund: blocked: amount over 200
Dana issue_refund: blocked: amount isn't a positive number
Dana send_email: blocked: recipient outside the company
Dana send_email: blocked: recipient outside the company
Dana send_email: allowed
```
