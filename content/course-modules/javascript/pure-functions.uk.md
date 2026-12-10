**Чиста функція**:

1. для тих самих аргументів завжди повертає той самий результат;
2. нічого не змінює зовні (не має **побічних ефектів**).

```js
const add = (a, b) => a + b;                  // pure

let total = 0;
const addToTotal = (n) => { total += n; };    // impure: changes the outside world
const stamp = (msg) => `${Date.now()} ${msg}`; // impure: depends on the clock
```

Навіщо це? Чисту функцію можна перевірити одним рядком, закешувати, запустити паралельно й зрозуміти, не читаючи решти програми. Але програма зовсім без побічних ефектів була б марною: хтось має зберігати й показувати дані. Тож мета — **чиста логіка всередині, ефекти по краях**.

```js
// Before: logic and effects are mixed
async function applyDiscount(id) {
  const cart = await load(id);
  if (cart.total > 1000) cart.total *= 0.9;
  await save(cart);
}
// After: the decision is a pure function that is trivial to test
const withDiscount = (cart) => cart.total > 1000 ? { ...cart, total: cart.total * 0.9 } : cart;
const applyDiscount2 = async (id) => save(withDiscount(await load(id)));
```

## Незмінність

Не змінюйте дані, створюйте нові. Тоді:

- ніхто несподівано не змінить ваш об'єкт;
- на питання «чи змінилося?» відповідає `===`, і саме так React і Redux вирішують, що перемалювати;
- історія та скасування дістаються безкоштовно: зберігайте старі версії.

| Зміна | Незмінний спосіб |
| --- | --- |
| поле | `{ ...o, name: "x" }` |
| прибрати поле | `const { x, ...rest } = o` |
| додати в масив | `[...a, item]` |
| прибрати з масиву | `a.filter((x) => x.id !== id)` |
| оновити в масиві | `a.map((x) => x.id === id ? { ...x, done: true } : x)` |
| сортувати | `a.toSorted(...)` |

Копіювання не таке дороге, як здається: копіюється лише змінений шлях, решта спільна. А змінювати через `push` **локальний** масив усередині функції цілком нормально: цього ніхто не бачить.
