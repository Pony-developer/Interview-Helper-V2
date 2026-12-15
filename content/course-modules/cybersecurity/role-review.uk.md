Раз на квартал команда переглядає, хто має доступ до продакшн-середовища. Ви отримуєте експорт принципалів (людей і користувачів застосунків) та ролей безпеки й пишете `review(principals, roles)`, що повертає рядки звіту.

Відсортуйте принципалів за іменем. Для кожного зберіть проблеми в такому порядку:

1. Користувач типу `application` з роллю, що має `systemAdmin`: `application user with System Administrator`.
2. Для кожної чутливої таблиці в порядку `account`, `contact`: якщо будь-яка з ролей принципала дає на неї `delete` з глибиною `Organization`, — `organization-wide delete on <table>`.
3. Користувач типу `user` (людина) без `mfa`: `no MFA`.
4. `lastSignInDays` більше за 90: `inactive for <n> days`.

Кожен рядок — `Name: OK` або `Name: ` і проблеми через `; `.

Останній рядок рахує **людей** (не користувачів застосунків) з роллю System Administrator. Більше 2: `Too many system administrators: <n> (<імена в порядку сортування через ", ">); keep 2 or fewer`. Інакше `System administrators: <n>`.

## Очікуваний вивід

```text
Anna Koval: OK
Bohdan Lys: organization-wide delete on account
Chen Wu: OK
Dana Ross: no MFA
ERP Integration: OK
Eva Marsh: organization-wide delete on account; organization-wide delete on contact; inactive for 120 days
Ivan Petrenko: OK
Migration Tool: application user with System Administrator; inactive for 200 days
Too many system administrators: 3 (Chen Wu, Dana Ross, Ivan Petrenko); keep 2 or fewer
```
