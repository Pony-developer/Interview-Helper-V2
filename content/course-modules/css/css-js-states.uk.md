JavaScript вирішує, **у якому стані** сторінка, а CSS — **який вона має вигляд**. Не змішуйте обов'язків.

```js
// bad: the look is written in the script
menu.style.display = "block";
menu.style.background = "white";

// good: only the state changes
menu.classList.add("is-open");
```

Вбудовані стилі зі скрипту сильніші за весь ваш CSS, і їх не змінити ні медіазапитом, ні темою.

## Три способи передати стан

**Клас** — для «так чи ні»: `el.classList.toggle("is-open")`.

**Атрибут data** — коли значень кілька:

```css
.order[data-status="new"] { border-color: steelblue; }
.order[data-status="paid"] { border-color: seagreen; }
```

В атрибута завжди одне значення, тож не вийде одночасно «new» і «paid», як буває з класами.

**Атрибут ARIA** — коли він описує той самий стан для екранного читача. Оформлюйте прямо його, і вигляд не розійдеться зі змістом:

```css
[aria-expanded="true"] .arrow { rotate: 180deg; }
[aria-selected="true"] { font-weight: bold; }
[aria-invalid="true"] { border-color: crimson; }
[aria-busy="true"] { opacity: 0.5; }
```

## Передавання чисел: змінні

```js
card.style.setProperty("--x", `${event.offsetX}px`);
```

```css
.card { background: radial-gradient(circle at var(--x, 50%), gold, white); }
```

Скрипт передає лише число, а стиль вирішує, що з ним робити. Прочитати: `getComputedStyle(el).getPropertyValue("--x")`.
