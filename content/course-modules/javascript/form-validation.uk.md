Нижче є підробна форма, що поводиться як Client API для наявних у неї методів. Напишіть простір імен `Contoso.Contact` із двома обробниками:

- `onEmailChange(ctx)`: якщо e-mail не порожній і не має вигляду `x@y.z`, показати на контролі `emailaddress1` сповіщення `"Check the e-mail"` з id `"email"`; інакше прибрати його;
- `onSave(ctx)`: якщо в контакту немає ні e-mail, ні телефону (`telephone1`), скасувати збереження через `preventDefault()` і показати сповіщення форми `"Add an e-mail or a phone"` (рівень `"ERROR"`, id `"contact"`); інакше прибрати це сповіщення.

Пам'ятайте, що платформа викликає обробники без їхнього об'єкта.

## Очікуваний вивід

```text
ann@contoso.com
   emailaddress1: clear email
ann@contoso
   emailaddress1: notification email "Check the e-mail"
(empty)
   emailaddress1: clear email
save, no contacts
   form: ERROR contact "Add an e-mail or a phone"
saved: false
save, phone only
   form: clear contact
saved: true
```
