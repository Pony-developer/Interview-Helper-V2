## Добре кільце фокуса

```css
:focus-visible {
  outline: 3px solid var(--focus, #0f6cbd);
  outline-offset: 2px;
  border-radius: 4px;
}
```

- Завтовшки щонайменше **2px**, із контрастом **3:1** до оточення.
- `outline-offset` відділяє кільце від елемента, тож його видно на будь-якому тлі.
- Двоколірне кільце видно всюди: `box-shadow: 0 0 0 2px white, 0 0 0 4px black`.
- Ніщо його не закриває: жодного `overflow: hidden` у батьків, що обрізав би його.

## Високий контраст (forced colors)

У режимі високого контрасту Windows браузер замінює ваші кольори кольорами користувача. Тіні й фонові картинки зникають.

```css
@media (forced-colors: active) {
  .card { border: 1px solid CanvasText; }
  .icon { forced-color-adjust: auto; fill: ButtonText; }
  .btn:focus-visible { outline-color: Highlight; }
}
```

Системні кольори (`Canvas`, `CanvasText`, `ButtonText`, `Highlight`, `LinkText`) ідуть за темою користувача. Елемент, намальований лише тлом чи тінню, стає невидимим: дайте йому рамку, хоч і прозору.

## Інші побажання користувача

| Запит | Користувач хоче |
| --- | --- |
| `prefers-reduced-motion: reduce` | менше руху |
| `prefers-contrast: more` | сильнішого контрасту |
| `prefers-reduced-transparency: reduce` | без скла й прозорості |
| `prefers-color-scheme: dark` | темних кольорів |

## Розмір цілі та масштаб

Ціль має бути щонайменше 24×24px (WCAG 2.2); зручно — 44×44. Якщо іконка менша, збільште клікабельну ділянку padding або псевдоелементом:

```css
.icon-btn { position: relative; }
.icon-btn::after { content: ""; position: absolute; inset: -10px; }
```

За масштабу 400% сторінка має працювати на 320px без горизонтальної прокрутки: ще одна причина для адаптивної розкладки.
