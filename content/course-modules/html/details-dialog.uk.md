У браузері є готові віджети, які працюють із клавіатури й відомі екранним читачам.

## details: показати більше

```html
<details name="faq" open>
  <summary>How much is delivery?</summary>
  <p>It's free.</p>
</details>
<details name="faq">
  <summary>Can I return it?</summary>
  <p>Within 14 days.</p>
</details>
```

- `open`: відкрито від початку;
- однаковий `name`: відкрито лише один (акордеон);
- пошук на сторінці (Ctrl+F) знаходить текст усередині й відкриває його.

`hidden="until-found"` робить те саме для будь-якого блока: його сховано, але пошук його відкриє.

## dialog: вікно

```html
<button type="button" commandfor="ask" command="show-modal">Delete…</button>

<dialog id="ask" aria-labelledby="ask-title">
  <h2 id="ask-title">Delete the file?</h2>
  <form method="dialog">
    <button value="no" autofocus>Cancel</button>
    <button value="yes">Delete</button>
  </form>
</dialog>
```

- `command="show-modal"` + `commandfor` відкриває його без скрипту (*invoker commands*, з 2025 року). У старіших браузерах: `dialog.showModal()`.
- `<form method="dialog">` закриває вікно замість надсилання; `value` кнопки опиниться в `dialog.returnValue`.
- Esc закриває, решта сторінки недоступна, фокус повертається на кнопку.
- `autofocus`: куди піде фокус після відкриття. У небезпечному питанні — на безпечну кнопку.
- `closedby="any"` закриває кліком поза вікном.

Сам атрибут `open` показує **немодальне** вікно: сторінка позаду лишається доступною. Не пишіть його вручну.
