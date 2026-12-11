Переходу потрібен привід, і в нього лише два стани. Анімація починається сама, може мати багато кроків і повторюватися.

```css
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.heart { animation: pulse 1s ease-in-out infinite; }
```

`from` — це `0%`, `to` — `100%`. Якщо пропустити перший чи останній крок, береться власний стиль елемента.

| Властивість | Що задає |
| --- | --- |
| `animation-name` | які кадри |
| `animation-duration` | скільки триває; **типово 0s**, тож без неї нічого не буде |
| `animation-timing-function` | швидкість **між кожною парою кроків** |
| `animation-delay` | очікування; від'ємне починає з середини |
| `animation-iteration-count` | скільки разів; `infinite` |
| `animation-direction` | `alternate` — туди й назад |
| `animation-fill-mode` | що до та після |
| `animation-play-state` | `paused` |

## fill-mode, улюблене питання

Після кінця анімації елемент стрибає до власного стилю.

- `forwards`: лишити останній кадр.
- `backwards`: показувати перший кадр під час затримки.
- `both`: обидва.

## Один за одним

```css
.item { animation: appear 400ms ease-out both; }
.item:nth-child(2) { animation-delay: 100ms; }
.item:nth-child(3) { animation-delay: 200ms; }
```

Або через змінну: `animation-delay: calc(var(--i) * 100ms)` зі `style="--i: 2"` в HTML. Від'ємна затримка дає індикаторам стартувати вже «на ходу».

## Поважайте людей

У декого рух викликає запаморочення. Такі люди вмикають у системі «зменшити рух»:

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

М'якше: лишити проявлення, прибрати польоти й масштабування.
