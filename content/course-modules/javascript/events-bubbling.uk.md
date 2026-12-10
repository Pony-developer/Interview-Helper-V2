## Підписка

```js
const onClick = (event) => console.log("clicked", event.target);
button.addEventListener("click", onClick);
button.removeEventListener("click", onClick); // the same function!
```

Щоб зняти обробник, потрібен **той самий** об'єкт функції; нова стрілка з тим самим текстом не підійде. Корисні опції: `{ once: true }`, `{ passive: true }` (обіцяє не скасовувати прокручування), `{ signal }`.

## Подорож події

Клік на вкладеному елементі проходить три фази:

1. **занурення** (capture): від документа вниз до цілі;
2. **ціль**;
3. **спливання** (bubble): назад угору до документа.

Зазвичай обробники працюють на шляху вгору. З `{ capture: true }` — на шляху вниз.

- `event.target` — де це сталося (найглибший елемент);
- `event.currentTarget` — чий обробник виконується зараз.

```js
event.stopPropagation();  // don't go further up
event.preventDefault();   // cancel the browser's action: following a link, sending a form
```

Це різні речі. `stopPropagation` уживайте рідко: він тихо ламає код, що слухає вище, наприклад «закрити меню за кліком поза ним». Кілька подій (`focus`, `blur`, `mouseenter`) не спливають.

## Делегування

Тисячі рядків не потрібна тисяча обробників. Поставте один на батька:

```js
table.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || !table.contains(button)) return;
  const row = button.closest("tr");
  if (button.dataset.action === "delete") row.remove();
});
```

`closest` потрібен, бо клік може влучити в іконку всередині кнопки. Користь: менше пам'яті, а додані згодом рядки працюють самі.

## Власні події

```js
el.dispatchEvent(new CustomEvent("cart:add", {
  detail: { id: 7 },
  bubbles: true,
}));
document.addEventListener("cart:add", (e) => console.log(e.detail.id));
```

Так частини сторінки можуть спілкуватися, не знаючи одна про одну.
