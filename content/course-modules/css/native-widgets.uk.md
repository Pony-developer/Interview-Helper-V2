У браузера є готові віджети. Вони працюють із клавіатури й майже не потребують JavaScript: лишається їх оформити.

## details: акордеон

```html
<details name="faq">
  <summary>How much is delivery?</summary>
  <p>It's free.</p>
</details>
```

```css
summary { list-style: none; cursor: pointer; }
summary::after { content: "+"; }
details[open] summary::after { content: "−"; }
```

`list-style: none` прибирає трикутник (старому Safari потрібен ще `summary::-webkit-details-marker { display: none }`). Кілька `details` з однаковим `name` закривають одне одного.

## dialog: модальне вікно

```css
dialog {
  border: 0;
  border-radius: 16px;
  padding: 24px;
  max-width: min(90vw, 480px);
}
dialog::backdrop { background: rgb(0 0 0 / 60%); }
```

JavaScript відкриває його через `showModal()`. Решта сторінки стає недоступною, Esc закриває, фокус повертається. Воно вище за будь-який `z-index`. Не задавайте `display` самому `dialog`, інакше його буде видно й закритим: пишіть `dialog[open] { display: grid }`.

## popover: меню чи підказка

```html
<button popovertarget="menu">Menu</button>
<div id="menu" popover>…</div>
```

Жодного рядка JavaScript: відкривається кліком, закривається через Esc або клік поза ним. Відкритий стан оформлюють через `:popover-open`.

| | `dialog` + `showModal()` | `popover` |
| --- | --- | --- |
| Сторінка позаду | заблокована | працює |
| Клік поза вікном | не закриває | закриває |
| Для чого | підтвердження, форми | меню, підказки |
