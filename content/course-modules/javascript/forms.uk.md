## Ловіть submit, а не click

```js
form.addEventListener("submit", async (event) => {
  event.preventDefault();                     // don't reload the page
  const data = Object.fromEntries(new FormData(form));
  console.log(data.email, data.password);
});
```

Подія `submit` спрацьовує і на Enter, тож форма працює з клавіатури. `FormData` збирає всі поля, що мають `name`. Усі значення — **рядки** (або файли), а непозначеного прапорця там узагалі немає. Кілька значень з одним ім'ям дає `formData.getAll("tags")`.

## Яку подію обрати

| Подія | Коли |
| --- | --- |
| `input` | за кожної зміни тексту |
| `change` | коли редагування завершено (для тексту), одразу (для прапорців і списків) |
| `focus` / `blur` | вхід у поле й вихід; не спливають |
| `focusin` / `focusout` | те саме, але спливають |

## Перевірка

Почніть із того, що HTML дає безкоштовно: `required`, `type="email"`, `minlength`, `pattern`. Із JavaScript:

```js
input.setCustomValidity(input.value === other.value ? "" : "Passwords differ");
if (!form.reportValidity()) return;   // shows the browser's hints
```

Перевірка у браузері — для **зручності**. Будь-хто може надіслати запит в обхід вашої сторінки, тож сервер має перевірити все ще раз.

## Клавіатура

```js
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDialog();
  if ((e.ctrlKey || e.metaKey) && e.code === "KeyS") {
    e.preventDefault();
    save();
  }
});
```

`e.key` — символ (`"s"` або `"і"` в українській розкладці). `e.code` — фізична клавіша (`"KeyS"`). Для гарячих клавіш беріть `code`, щоб вони працювали в будь-якій розкладці.

## Вказівник

`pointerdown`, `pointermove` і `pointerup` однаково працюють для миші, пальця й пера. Під час перетягування викличте `el.setPointerCapture(e.pointerId)`, щоб не загубити вказівник поза елементом.

І пам'ятайте: `<div>` з обробником кліку — не кнопка. Він не отримує фокус, не реагує на Enter і невидимий для програми читання з екрана. Беріть `<button>`.
