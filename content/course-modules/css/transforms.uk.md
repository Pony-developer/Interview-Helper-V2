`transform` зсуває, обертає й масштабує елемент **після** розкладки. Сусіди не помічають: первісне місце лишається.

```css
.a { transform: translate(20px, -10px); }
.b { transform: rotate(45deg); }
.c { transform: scale(1.2); }
.d { transform: skewX(10deg); }
```

- `translate(50%, 0)`: відсотки — від **власного** розміру елемента.
- `rotate`: за годинником, у `deg` або `turn` (`0.5turn` — догори дриґом).
- `scale(-1, 1)`: дзеркальне відображення.

## Порядок важливий

Функції виконуються **зліва направо**, кожна в осях, які лишила попередня:

```css
.x { transform: rotate(90deg) translateX(100px); }
.y { transform: translateX(100px) rotate(90deg); }
```

`.x` повертається, а тоді йде своєю новою віссю, тобто **вниз**. `.y` їде праворуч і повертається на місці.

## Окремі властивості

```css
.card { translate: 0 -4px; rotate: 2deg; scale: 1.05; }
```

Вони зручніші: змініть `scale` при наведенні й не втратите `rotate`. З одним `transform` друге правило повністю замінює перше.

`transform-origin: left top` задає точку, довкола якої обертатися (типово — центр).

## 3D

```css
.scene { perspective: 800px; }
.card { transform: rotateY(40deg); transform-style: preserve-3d; }
.back { backface-visibility: hidden; transform: rotateY(180deg); }
```

`perspective` у батька дає глибину: що менше, то сильніше. `preserve-3d` лишає дітей у 3D. `backface-visibility: hidden` ховає зворотний бік: це все, що треба для картки, яка перевертається.

Пам'ятайте: `transform` не діє на звичайні рядкові елементи та створює контекст накладання.
