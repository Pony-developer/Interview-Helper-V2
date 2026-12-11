## Вікна та меню

```html
<button commandfor="cart" command="show-modal">Cart</button>
<dialog id="cart" closedby="any">…</dialog>
```

`command` буває `show-modal`, `close`, `request-close`, `toggle-popover`, `show-popover`, `hide-popover` або власний із двома дефісами: `--spin` (скрипт ловить подію `command`). `closedby="any"` закриває вікно кліком поза ним.

## Оформлений select

```html
<select>
  <button><selectedcontent></selectedcontent></button>
  <option value="ua"><img src="ua.svg" alt=""> Ukraine</option>
</select>
```

Із CSS `appearance: base-select` список може мати картинки й будь-який вигляд. Браузери без підтримки покажуть звичайний список: картинки просто зникнуть. `<hr>` між варіантами вже працює всюди.

## Миттєві сторінки

```html
<script type="speculationrules">
{
  "prerender": [{
    "where": { "href_matches": "/tents/*" },
    "eagerness": "moderate"
  }]
}
</script>
```

Коли відвідувач наводить курсор на посилання, браузер готує наступну сторінку заздалегідь, і вона відкривається миттєво. У Chromium; інші це ігнорують.

## Дрібниці

| Що | Навіщо |
| --- | --- |
| `<meta name="color-scheme" content="light dark">` | одразу темні поля та прокрутка, без білого спалаху |
| `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#111">` | колір панелі браузера |
| `hidden="until-found"` | сховано, але Ctrl+F знайде |
| `fetchpriority` | важливість файлу |
| `<link blocking="render">`, `<script blocking="render">` | без цього нічого не малювати |
| `writingsuggestions="false"` | без підказок ШІ в полі |
| `<template shadowrootmode>` | тіньове дерево без скрипту |
| `popover="hint"` | підказка, що не закриває меню |

Пам'ятайте: список застаріє, а питання «що, коли це не підтримується?» — ні.
