Короткі рецепти, що замінюють зайві класи та JavaScript.

**Усі, крім останнього**

```css
li:not(:last-child) { border-bottom: 1px solid silver; }
```

**Перші три; усі від четвертого; від другого до п'ятого**

```css
li:nth-child(-n + 3) { color: teal; }
li:nth-child(n + 4) { color: gray; }
li:nth-child(n + 2):nth-child(-n + 5) { background: lavender; }
```

**Третій серед тих, що мають клас.** Звичайний `:nth-child` рахує всіх, а новий `of` — лише потрібних:

```css
:nth-child(3 of .active) { font-weight: bold; }
```

**За кількістю**: список, у якому чотири пункти чи більше:

```css
ul:has(> li:nth-child(4)) { columns: 2; }
```

**Усі, крім того, що під мишею**

```css
.cards:has(.card:hover) .card:not(:hover) { opacity: 0.5; }
```

**Попередній сусід**: «підпис просто перед полем з помилкою»:

```css
label:has(+ input:invalid) { color: crimson; }
```

**Зовнішні посилання**

```css
a[href^="http"]:not([href*="example.com"])::after { content: " ↗"; }
```

**Зображення без опису, щоб знаходити помилки**

```css
img:not([alt]) { outline: 5px solid red; }
```

**Зменшити вагу типових стилів**

```css
:where(article) :where(h1, h2, p) { margin-block: 1em; }
```

Такі правила легко перевизначити будь-яким класом: їхня специфічність нульова.
