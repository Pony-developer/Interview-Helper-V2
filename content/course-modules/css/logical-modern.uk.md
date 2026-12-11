Арабською та івритом читають справа наліво, тож «лівий відступ» там хибний. **Логічні** властивості говорять про початок і кінець тексту:

| Фізична | Логічна |
| --- | --- |
| `margin-left` | `margin-inline-start` |
| `padding-left` + `padding-right` | `padding-inline` |
| `padding-top` + `padding-bottom` | `padding-block` |
| `width`, `height` | `inline-size`, `block-size` |
| `left: 0; right: 0` | `inset-inline: 0` |
| `text-align: left` | `text-align: start` |
| `border-top-left-radius` | `border-start-start-radius` |

*Inline* — уздовж рядка тексту, *block* — упоперек. З `dir="rtl"` усе віддзеркалюється саме. Та й для однієї мови зручно: `padding-inline: 16px` коротше за два рядки.

## Корисні новинки

**Спливні вікна без JavaScript.** HTML-атрибут `popover` відкривається кнопкою з `popovertarget`, закривається через Esc і завжди зверху. **Anchor positioning** ставить його поруч із кнопкою:

```css
.btn { anchor-name: --menu; }
.menu {
  position-anchor: --menu;
  position-area: bottom;
  position-try-fallbacks: flip-block;
}
```

Останній рядок перекидає його вгору, якщо знизу бракує місця.

**Поява з `display: none`:**

```css
.menu {
  opacity: 1;
  transition: opacity 200ms, display 200ms allow-discrete;
  @starting-style { opacity: 0; }
}
```

**Менш відоме, але корисне:**

| Властивість | Для чого |
| --- | --- |
| `inset: 0` | усі чотири боки разом |
| `accent-color` | колір прапорців |
| `scrollbar-gutter: stable` | сторінка не стрибає, коли з'являється смуга прокрутки |
| `scroll-margin-top: 80px` | липка шапка не закриває заголовок після кліка на `#посилання` |
| `overscroll-behavior: contain` | прокрутка вікна не прокручує сторінку |
| `text-box: trim-both cap alphabetic` | прибирає порожнечу над і під літерами |
| `sibling-index()` | номер елемента, для затримок (новинка, ще не всюди) |
