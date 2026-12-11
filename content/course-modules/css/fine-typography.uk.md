## Вертикальний ритм

Оберіть базову висоту рядка, скажімо 24px, і робіть кожну вертикальну відстань кратною їй: відступи, висоту рядків заголовків, зображення. Текст тоді лягає на рівну сітку, і сторінка має спокійний вигляд.

```css
body { font-size: 16px; line-height: 24px; }
h2 { font-size: 28px; line-height: 48px; margin: 48px 0 0; }
p { margin: 0 0 24px; }
```

## Буквиці й цитати

```css
.article > p:first-of-type::first-letter {
  float: left;
  font-size: 3.2em;
  line-height: 1;
  margin: 4px 8px 0 0;
}
.pull {
  font-size: 1.5em;
  font-style: italic;
  border-block: 2px solid;
  padding-block: 12px;
}
```

`::first-letter` оформлює першу літеру; притиснута через float, вона стає класичною буквицею. Новинка: `initial-letter: 3` робить те саме й вирівнює літеру на три рядки, але поки не всюди.

## Тонке налаштування

| Властивість | Для чого |
| --- | --- |
| `font-variant-numeric: tabular-nums` | однакові цифри в таблицях |
| `font-variant-numeric: oldstyle-nums` | цифри, що вписуються в малі літери |
| `font-variant-caps: small-caps` | капітель |
| `font-feature-settings: "liga" 0` | вимкнути лігатури в шрифті для коду |
| `text-decoration-thickness`, `text-underline-offset` | охайне підкреслення |
| `text-wrap: pretty` | без самотнього слова наприкінці абзацу |
| `hanging-punctuation: first` | лапки висять за межами тексту (Safari) |

## Варіативні шрифти

Один файл з усіма товщинами й ширинами, якими керують осі:

```css
h1 { font-weight: 720; font-stretch: 85%; }
.x { font-variation-settings: "wght" 650, "opsz" 32; }
```

Можлива товщина на зразок 720, а переходи між товщинами можна анімувати.
