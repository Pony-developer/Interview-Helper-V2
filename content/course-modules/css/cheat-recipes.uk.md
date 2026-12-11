**Скидання для початку проєкту**

```css
*, *::before, *::after { box-sizing: border-box; }
* { margin: 0; }
body { line-height: 1.5; min-height: 100dvh; }
img, video, svg { display: block; max-width: 100%; height: auto; }
input, button, textarea, select { font: inherit; color: inherit; }
p, h1, h2, h3 { overflow-wrap: break-word; }
h1, h2, h3 { text-wrap: balance; line-height: 1.2; }
```

**Три крапки: один рядок / кілька рядків**

```css
.one { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.many { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
```

**Лише для екранних читачів**

```css
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
```

**Клікається вся картка**

```css
.card { position: relative; }
.card a::after { content: ""; position: absolute; inset: 0; }
```

**Проміжки між усіма дітьми**

```css
.flow > * + * { margin-top: 1em; }
```

**Гнучкий шрифт**

```css
h1 { font-size: clamp(1.75rem, 1rem + 3vw, 3.5rem); }
```

**Темна тема**

```css
:root { color-scheme: light dark; --bg: light-dark(white, #111); }
```

**Менше руху**

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

**Знайти, що завелике**

```css
* { outline: 1px solid red; }
```
