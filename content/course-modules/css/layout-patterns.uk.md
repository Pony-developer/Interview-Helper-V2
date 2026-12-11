**1. Контейнер**

```css
.container { width: min(100% - 2rem, 70rem); margin-inline: auto; }
```

**2. Центрування**

```css
.center { display: grid; place-items: center; min-height: 100dvh; }
```

**3. Стос** (стовпець із проміжками)

```css
.stack { display: grid; gap: 1rem; }
```

**4. Гроно** (теги, кнопки)

```css
.cluster { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
```

**5. Ряд із чимось у кінці**

```css
.split { display: flex; } .split > :last-child { margin-left: auto; }
```

**6. Адаптивна сітка**

```css
.grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); }
```

**7. Бічна панель, що сама переноситься**

```css
.sidebar { display: flex; flex-wrap: wrap; gap: 1rem; }
.sidebar > aside { flex: 1 1 15rem; }
.sidebar > main { flex: 999 1 60%; }
```

Завдяки `999` головна частина забирає майже все вільне місце; коли їй уже не вистачає 60%, переходить на новий рядок.

**8. Підвал унизу**

```css
body { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
```

**9. Текст із картинками на всю ширину**

```css
.article { display: grid; grid-template-columns: 1fr min(65ch, 100%) 1fr; }
.article > * { grid-column: 2; }
.article > .wide { grid-column: 1 / -1; }
```

**10. Одне поверх іншого**

```css
.overlap { display: grid; } .overlap > * { grid-area: 1 / 1; }
```
