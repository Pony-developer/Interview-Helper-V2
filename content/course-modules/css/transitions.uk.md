Перехід перетворює стрибок між двома значеннями на плавну зміну:

```css
.btn {
  background: seagreen;
  transition: background-color 200ms ease-out;
}
.btn:hover { background: darkgreen; }
```

Порядок: властивість, тривалість, функція часу, затримка. Пишіть його на **самому елементі**, а не на `:hover`, інакше плавно буде лише в один бік.

```css
.card {
  transition: transform 200ms ease-out, box-shadow 200ms ease-out;
}
```

## Функції часу

| Функція | Відчуття |
| --- | --- |
| `ease` (типово) | м'який початок і кінець |
| `ease-out` | швидко, далі сповільнюється: для того, що **з'являється** |
| `ease-in` | прискорюється: для того, що **зникає** |
| `linear` | рівномірно: для спінерів |
| `cubic-bezier(.34, 1.56, .64, 1)` | трохи «перелітає» й вертається |
| `steps(4)` | стрибками |

Хороші тривалості: 100–200ms для кнопок, 200–300ms для меню й вікон. Довше — вже повільно.

## Що не буває плавним

- **`display`** стрибає. Для спливних вікон беріть `opacity` + `visibility` (або нове `transition-behavior: allow-discrete` з `@starting-style`).
- **`height: auto`**: браузер не знає числа наперед. Прийом, що працює всюди, — анімувати рядок сітки:

```css
.wrap { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 250ms; }
.wrap.open { grid-template-rows: 1fr; }
.wrap > * { overflow: hidden; }
```

- **Градієнти**: анімуйте `opacity` шару або беріть `@property`.

## Уникайте transition: all

Він анімує те, чого ви не планували (скажімо, колір при зміні теми), і дорожчий. Перелічуйте властивості.

Найдешевші `transform` і `opacity`: вони не змушують браузер перераховувати сторінку.
