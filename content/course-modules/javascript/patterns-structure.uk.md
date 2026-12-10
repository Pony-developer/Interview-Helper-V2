Патерн — це розв'язок поширеної задачі, який має ім'я. У JavaScript багато класичних патернів стискаються до кількох рядків, бо функції — це значення.

## Фабрика: приховати створення об'єкта

```js
function createStorage(kind) {
  const data = new Map();
  if (kind === "memory") return { get: (k) => data.get(k), set: (k, v) => data.set(k, v) };
  if (kind === "local") return {
    get: (k) => JSON.parse(localStorage.getItem(k)),
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  };
  throw new Error(`Unknown storage: ${kind}`);
}
```

Решта коду знає лише `get` і `set`. У тесті ви просите `"memory"`.

## Одинак: один на всіх

ES-модуль уже такий, бо виконується один раз:

```js
// config.js
export const config = { apiUrl: "/api" };
```

Обережно: одинак — це глобальна змінна в костюмі. Через нього тести залежать один від одного.

## Стратегія: взаємозамінні алгоритми

Замість ланцюжка `if` — об'єкт із функціями:

```js
const shipping = {
  post: (kg) => 50 + kg * 5,
  courier: (kg) => 120 + kg * 8,
  pickup: () => 0,
};
const cost = (way, kg) => {
  const strategy = shipping[way];
  if (!strategy) throw new Error(`Unknown way: ${way}`);
  return strategy(kg);
};
console.log(cost("post", 2), cost("pickup", 9)); // 60 0
```

Новий спосіб доставки — один новий рядок, а наявний код лишається недоторканим.

## Адаптер: щоб підійшло

Обгортка надає чужому інтерфейсу потрібної вам форми:

```js
const toCelsiusSensor = (american) => ({
  read: () => Math.round((american.fahrenheit() - 32) / 1.8),
});
console.log(toCelsiusSensor({ fahrenheit: () => 212 }).read()); // 100
```

Обгортайте так сторонні бібліотеки, і заміна однієї з них означатиме зміну одного файлу.

## Фасад: прості двері до складної системи

`openVideo(url)` усередині може створювати програвач, завантажувати субтитри й відновлювати позицію, але той, хто викликає, бачить одну функцію.
