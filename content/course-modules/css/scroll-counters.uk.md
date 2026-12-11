## Карусель без JavaScript

```css
.carousel {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.carousel > * {
  flex: 0 0 100%;
  scroll-snap-align: start;
}
```

Після гортання слайд «прилипає» до краю. `mandatory` прилипає завжди, `proximity` — лише поблизу. `scroll-padding` лишає місце для липкої шапки.

`scroll-behavior: smooth` на `html` робить переходи до `#якорів` плавними.

## Лічильники

```css
article { counter-reset: section; }
article h2 { counter-increment: section; }
article h2::before { content: counter(section) ". "; }
```

Скинути, додати, показати. Номери оновлюються, коли ви додаєте чи прибираєте заголовки. Для вкладених списків є `counters(item, ".")`: 1.2.3. Формати: `counter(section, upper-roman)`.

## Списки

```css
li::marker { color: teal; font-weight: bold; }
ul { list-style: "→ "; }
```

`::marker` — це сам маркер. Змінити можна лише колір, шрифт і вміст. Прибрати: `list-style: none` (VoiceOver у Safari тоді перестане звати це списком; додайте `role="list"`).

## Вміст з атрибутів

`content: attr(data-tip)` показує текст з атрибута; `content: "" / "alt"` задає або прибирає те, що скаже екранний читач.
