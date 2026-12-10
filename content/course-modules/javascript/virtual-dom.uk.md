Бібліотеки на кшталт React описують сторінку звичайними об'єктами. Напишіть дві функції:

- `h(tag, props, ...children)` повертає `{ tag, props, children }`; `props` може бути `null`, вкладені масиви дітей розгортаються, а `null`, `undefined` і булеві викидаються;
- `render(node)` перетворює такий об'єкт на рядок HTML. Текст екранується (`&`, `<`, `>`); атрибут зі значенням `true` пишеться без значення, з `false` чи `null` — не пишеться; `className` стає `class`; імена на `on` пропускаються; `br`, `img` та `input` не мають закривального тегу; у значеннях атрибутів екрануються `&` і `"`.

Якщо `tag` — функція, викличте її з `{ ...props, children }` і відрендеріть результат.

## Очікуваний вивід

```text
<ul id="list"><li class="item">tea</li><li class="item">bun &amp; jam</li><li class="item">&lt;3 <b>42</b></li></ul>
<input disabled value="say &quot;hi&quot;">
```
