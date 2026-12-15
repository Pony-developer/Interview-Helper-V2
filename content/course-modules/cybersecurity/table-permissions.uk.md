Перед запуском команда клієнтського порталу хоче перевірити свої дозволи таблиць на персонах. Напишіть `decide(user, privilege, record, permissions)` — спрощену модель того, як їх обчислює Power Pages.

Дозвіл **застосовується**, коли виконано все це:

- його `table` — це `table` запису;
- його `privileges` містять запитаний привілей;
- хоча б одна з його `roles` є серед `roles` користувача;
- запис **в області** (scope) користувача:
  - `Global`: будь-який запис;
  - `Contact`: `contactId` запису — це `contactId` користувача;
  - `Account`: `accountId` запису — це `accountId` користувача;
  - `Self`: запис — власний контакт користувача (`table` — `"contact"`, а `id` — `contactId` користувача).

В анонімного відвідувача `contactId` і `accountId` дорівнюють `null`, і він ніколи не потрапляє в області Contact, Account чи Self.

Поверніть `"allowed by <name> (<scope>)"` для **першого** дозволу в списку, що застосовується, або `"denied"`, якщо такого немає.

## Очікуваний вивід

```text
Anna read CS-1: allowed by Own cases (Contact)
Anna write CS-2: denied
Anna read CS-2: allowed by Company cases (Account)
Anna read CS-3: denied
Bohdan read CS-2: denied
Bohdan delete CS-3: denied
Anna write c1: allowed by Own profile (Self)
Anna write c2: denied
Visitor read KA-1: allowed by Knowledge articles (Global)
Visitor read CS-1: denied
```
