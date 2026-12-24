Дев'ять помилок, які трапляються в рецензіях коду найчастіше. Спершу дивіться на варіант «bad» і спробуйте знайти проблему самі, а тоді читайте далі.

## 1. Обгортка навколо готового проміса

```js
// bad
const loadBad = () => new Promise((resolve, reject) => {
  getData().then((d) => resolve(d.items)).catch(reject);
});
// good
const load = () => getData().then((d) => d.items);
```

`new Promise` потрібен лише там, де проміса **ще немає**: таймери, події, API з колбеками.

## 2. async-виконавець

```js
// bad: an exception is lost, and the promise hangs forever
new Promise(async (resolve) => {
  const data = await getData();   // rejected? nobody will call reject
  resolve(data);
});
```

`new Promise` ігнорує проміс, який повертає `async`-функція. Якщо всередині потрібен `await`, вам не потрібен `new Promise`.

## 3. Забутий return

Стрілка з фігурними дужками нічого не повертає. Наступний крок починається, не дочекавшись, і отримує `undefined`.

```js
// bad
login().then((user) => { loadCart(user); }).then(showCart);
// good
login().then((user) => loadCart(user)).then(showCart);
```

## 4. Проковтнута помилка

```js
// bad: "saved" is shown even when saving failed
save().catch((e) => console.log(e)).then(() => show("saved"));
// good
save().then(() => show("saved")).catch(showError);
```

`catch`, який лише пише в консоль, повертає `undefined`, тобто успіх.

## 5. forEach з async

`forEach` не чекає на колбек. Послідовно — `for...of` з `await`, паралельно — `Promise.all(items.map(...))`.

## 6. filter і some з async

```js
const isOk = async (n) => n > 1;
console.log([1, 2, 3].filter(isOk).length);            // 3: every promise is truthy
const flags = await Promise.all([1, 2, 3].map(isOk));
console.log([1, 2, 3].filter((_, i) => flags[i]));     // [ 2, 3 ]
```

Та сама пастка в `if (checkAccess())` без `await`: проміс — це об'єкт, а об'єкт завжди істинний. Це вже не просто баг, а діра в безпеці.

## 7. Послідовно без потреби

Два незалежні `await` поспіль подвоюють час очікування. Запитайте: чи потрібен другому результат першого? Ні — тоді `Promise.all`.

## 8. Спільний стан через await

```js
let total = 0;
const delay = (v) => new Promise((r) => setTimeout(r, 5, v));
async function add(n) {
  total = total + (await delay(n));   // total was read BEFORE the wait
}
await Promise.all([add(1), add(2)]);
console.log(total);                   // 2, not 3
```

Потоків немає, а гонитва є: між читанням і записом функція спала. Спершу дочекайтеся: `const v = await delay(n); total += v;`.

## 9. Проміс замість колбека, який викликають багато разів

Промісифікація годиться, лише якщо колбек викликають **один раз**. Для `addEventListener`, `setInterval` чи прогресу завантаження проміс побачить першу подію й проґавить решту.

## Що зловить лінтер

У проєкті на TypeScript увімкніть правила `typescript-eslint`: `no-floating-promises` (пункт 3), `no-misused-promises` (5 і 6), `await-thenable`. Правило ESLint `no-async-promise-executor` ловить пункт 2, а `require-atomic-updates` намагається помітити пункт 8.
