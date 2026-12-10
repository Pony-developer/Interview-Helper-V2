Код читають значно частіше, ніж пишуть. Перший його читач — ви самі через пів року, коли вже нічого не пам'ятаєте.

## Імена

Добре ім'я відповідає на питання «що це?» і робить коментар непотрібним.

```js
// before
const d = 86400000;
const arr2 = arr.filter((x) => Date.now() - x.t < d);

// after
const DAY_MS = 24 * 60 * 60 * 1000;
const recentOrders = orders.filter((order) => Date.now() - order.createdAt < DAY_MS);
```

| Що | Як | Приклади |
| --- | --- | --- |
| Змінна | іменник | `user`, `totalPrice` |
| Функція | дієслово | `loadUser`, `formatPrice` |
| Булеве | запитання | `isOpen`, `hasAccess`, `canEdit` |
| Список | множина | `users`, `selectedIds` |
| Обробник | handle/on | `handleSubmit`, `onClose` |

Уникайте `data`, `info`, `temp`, `doStuff` і заперечень на зразок `isNotDisabled`.

## Функції

- **Одне завдання.** Якщо в назві потрібне «і», тут дві функції.
- **Один рівень подробиць.** `checkout` викликає `validate`, `pay` і `notify`, а не заглиблюється у формат дати.
- **Без булевих прапорців.** `render(true)` нічого не каже; краще дві функції або `{ compact: true }`.
- **Або повертає, або змінює.** Функція на ім'я `getUser` не має нічого зберігати.

## Коментарі

Пояснюйте **навіщо**, а не що:

```js
i++; // increase i                       useless
// Safari fires "blur" twice, so we skip the second one   priceless
```

Закоментований код краще видалити: git його пам'ятає.

## Пласке краще за вкладене

```js
// before: the main path is at the bottom of a pit
function save(user) {
  if (user) {
    if (user.email) {
      if (!user.blocked) {
        return db.save(user);
      }
    }
  }
  return null;
}
// after: exceptions leave at once
function save2(user) {
  if (!user?.email || user.blocked) return null;
  return db.save(user);
}
```

## Хай про стиль сперечаються машини

Пробіли, лапки й коми — справа Prettier, підозрілий код — ESLint. Перевірка коду (code review) — для того, чого машини не бачать: чи зрозуміло, чи правильно і чи взагалі це потрібно?
