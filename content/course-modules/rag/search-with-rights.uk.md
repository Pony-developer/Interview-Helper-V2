Однією системою користуються дві компанії: «Lampa» і «Vesna». Напишіть пошук, який не показує зайвого, і тест, який упіймає пошук, що показує.

**`may_see(user, record, today)`**: та сама компанія; запис відкритий для всіх (`groups` порожнє) або має спільну групу з користувачем; `today` лежить між `since` та `until` включно. Дати вигляду `2026-12-25` порівнюються як рядки.

**`SafeSearch`**, виклик `search(user, query, k, today)`: щонайбільше `k` ідентифікаторів, спершу найсхожіші, рівні — за id.

- Фільтруйте **до** вибору найкращих.
- Результати кешуються. Ключ має містити все, від чого вони залежать, зокрема права, але не ім'я: люди з однаковими правами користуються спільним кешем. Справжні пошуки рахуйте в `computed`.
- `forget(id)` видаляє запис. З кешу він теж не повинен повернутися.

**`leaks(search, users, records, today)`** перевіряє **будь-який** пошук із такою самою сигнатурою. Для кожного запису візьміть його вектор як запит і попросіть `len(records)` результатів для кожного користувача. Поверніть упорядковані пари (ім'я користувача, id) без повторів, яких цей користувач не мав отримати.

Потім тест випробовують на трьох поганих пошуках. Найпідступніший — зі спільним кешем: сам пошук там правильний.

## Очікуваний результат

```text
Olha ['rules', 'salaries']
Max ['rules']
Vira ['vesna-rules', 'vesna-hr']
in January: ['rules', 'new-rules'] | a year ago: ['rules', 'old-rules']
leaks: []
the same rights, the same cache: 0
other rights are computed anew: 1
forgotten at once: ['rules']
without a filter: 13
only the company: [('Max', 'new-rules'), ('Max', 'old-rules'), ('Max', 'salaries'), ('Olha', 'new-rules'), ('Olha', 'old-rules')]
a common cache: [('Max', 'salaries'), ('Vira', 'rules'), ('Vira', 'salaries')]
the filter after the search leaves 1 of 3
```
