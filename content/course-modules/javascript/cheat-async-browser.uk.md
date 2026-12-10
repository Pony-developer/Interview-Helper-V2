## Проміси

| Хочу | Пишу |
| --- | --- |
| чекати на всіх, впасти на першій помилці | `await Promise.all(list)` |
| чекати на всіх, разом із помилками | `await Promise.allSettled(list)` |
| першого завершеного | `await Promise.race(list)` |
| першого успішного | `await Promise.any(list)` |
| один за одним | `for (const x of list) await f(x)` |
| усі одразу | `await Promise.all(list.map(f))` |
| паузу | `await new Promise((r) => setTimeout(r, ms))` |
| обмежити час `fetch` | `fetch(url, { signal: AbortSignal.timeout(5000) })` |

Порядок виконання: **поточний код → усі мікрозавдання → одне завдання → усі мікрозавдання → …**

## Надійний запит

```js
async function api(path, options) {
  const res = await fetch(path, { signal: AbortSignal.timeout(8000), ...options });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}
```

## DOM

| Хочу | Пишу |
| --- | --- |
| знайти | `document.querySelector("#id .class")` |
| знайти всі | `[...document.querySelectorAll("li")]` |
| текст | `el.textContent = "..."` |
| клас | `el.classList.toggle("open", isOpen)` |
| створити | `Object.assign(document.createElement("li"), { textContent: "..." })` |
| видалити | `el.remove()` |
| data-атрибут | `el.dataset.userId` |
| найближчого предка | `el.closest(".card")` |
| дані форми | `Object.fromEntries(new FormData(form))` |

## Події

| Хочу | Пишу |
| --- | --- |
| підписатися | `el.addEventListener("click", fn)` |
| лише раз | `{ once: true }` |
| відписати гуртом | `{ signal: controller.signal }` |
| скасувати дію браузера | `e.preventDefault()` |
| делегування | `const item = e.target.closest(".item")` |

## this за десять секунд

| Виклик | `this` |
| --- | --- |
| `obj.f()` | `obj` |
| `f()` | `undefined` |
| `new F()` | новий об'єкт |
| `f.call(x)`, `f.bind(x)()` | `x` |
| стрілка | як зовні |

## Яку структуру обрати

| Завдання | Структура |
| --- | --- |
| багато разів «чи є?» | `Set` |
| ключ → значення, ключі від користувачів | `Map` |
| запис із відомими полями | об'єкт |
| важливий порядок | масив |
| дані, що мають зникнути разом з об'єктом | `WeakMap` |
