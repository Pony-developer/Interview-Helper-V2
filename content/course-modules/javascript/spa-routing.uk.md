В **односторінковому застосунку** (SPA) перехід за посиланням не завантажує нової сторінки: JavaScript змінює адресу й перемальовує частину екрана. Це дають два інструменти браузера.

## URL: правильно розбираємо адреси

```js
const url = new URL("https://shop.ua/goods/7?color=red&size=M#reviews");
console.log(url.pathname, url.hash);            // /goods/7 #reviews
console.log(url.searchParams.get("color"));     // red
url.searchParams.set("color", "navy blue");
console.log(url.search);                        // ?color=navy+blue&size=M
console.log(new URL("../cart", "https://shop.ua/goods/7").href); // https://shop.ua/cart
```

Спеціальні символи він кодує сам. Ніколи не будуйте адрес через `"?q=" + text`: символ `&` у тексті все зламає.

## History API

```js
history.pushState({ page: 2 }, "", "/goods?page=2");  // a new address without a reload
window.addEventListener("popstate", (event) => {      // Back or Forward was pressed
  render(location.pathname, event.state);
});
```

`pushState` додає запис, `replaceState` замінює поточний (наприклад, на кожну літеру в пошуку). Зауважте: `pushState` не породжує `popstate`, тож перемальовуйте самі.

## Маршрутизатор за три кроки

1. Ловіть кліки на посиланнях: `event.preventDefault()` і `pushState`. Не чіпайте кліків із Ctrl, посилань на інші сайти та `download`.
2. Знайдіть маршрут за адресою: `/goods/:id` → компонент і `{ id: "7" }`.
3. Намалюйте його, прокрутіть угору, змініть `document.title` і перемістіть фокус, щоб програма читання з екрана помітила зміну.

Сервер має відповідати тим самим `index.html` на **будь-яку** адресу, інакше оновлення `/goods/7` дасть 404.

## Тримайте стан в адресі

Фільтри, номер сторінки, відкрита вкладка: усьому цьому краще в URL, ніж у змінній. Тоді посилання можна надіслати, зберегти й оновити, і працює кнопка «Назад».

## SPA чи звичайні сторінки?

| | SPA | Сторінки із сервера |
| --- | --- | --- |
| Перше завантаження | повільніше: спершу JavaScript | швидше |
| Переходи | миттєві | перезавантаження |
| Пошукові системи | складніше | легко |

Сучасні фреймворки (Next.js, Nuxt, SvelteKit) поєднують обидва: перша сторінка приходить готовою із сервера, а далі працює як SPA.
