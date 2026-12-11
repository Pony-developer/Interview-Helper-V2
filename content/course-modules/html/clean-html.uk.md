Добрий HTML зрозумілий тому, хто бачить його вперше.

## Стиль у десяти рядках

1. Два пробіли на рівень; дитина глибше за батька.
2. Назви малими літерами, лапки подвійні.
3. Логічні атрибути без значення: `disabled`.
4. Спершу `class`, тоді `id`, `data-*`, `src`/`href`, `alt`, `aria-*`.
5. Закривайте все.
6. Класи кажуть, **що це** (`price`), а не який має вигляд (`red-big`).
7. Жодних обгорток без причини.
8. Жодних `style="…"`.
9. Коментарі пояснюють **навіщо**, а не що.
10. Вміст без стилів має лишатися зрозумілим: вимкніть CSS і прочитайте.

## Суп із div

```html
<!-- Було -->
<div class="card"><div class="card-inner"><div class="title-wrap">
  <div class="title">Tent</div>
</div></div></div>

<!-- Стало -->
<article class="card"><h3>Tent</h3></article>
```

## Застаріле

| Було | Тепер |
| --- | --- |
| `<center>`, `align` | CSS `text-align` |
| `<font>`, `color`, `bgcolor` | CSS |
| `<big>`, `<tt>`, `<strike>` | CSS, `<code>`, `<s>` |
| `<marquee>`, `<blink>` | не треба |
| `<frame>`, `<frameset>` | `<iframe>` або звичайні сторінки |
| `<acronym>` | `<abbr>` |
| `name` у `<a>` | `id` |
| `type="text/javascript"` | нічого: це типове значення |

## Інструменти

- **validator.w3.org** (Nu Html Checker) знаходить помилки за стандартом;
- **axe DevTools**, **Lighthouse**, **WAVE**: доступність;
- **HTMLHint**, **Prettier**: стиль і форматування в редакторі;
- DevTools → *Elements*: що браузер зробив насправді.
