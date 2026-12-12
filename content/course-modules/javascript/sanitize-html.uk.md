Редактор коментарів дозволяє трохи форматування. Розібраний коментар подано деревом: текст — рядок, а елемент — `{ tag, attrs, children }`. Напишіть `sanitize(nodes)`, що повертає безпечний HTML:

- дозволені теги: `b`, `i`, `p`, `ul`, `li`, `a`, `br`; будь-який інший тег відкидається, але його діти лишаються;
- теги `script` і `style` відкидаються **разом** із вмістом;
- єдиний дозволений атрибут — `href` в `a`, і лише з `http:`, `https:` чи `mailto:` (перевіряйте через `new URL`); посилання завжди отримує `rel="nofollow noopener"`;
- текст і значення атрибутів екрануються (`&`, `<`, `>`, `"`); `br` не має закривального тегу.

## Очікуваний вивід

```text
<p>Hi <b>&lt;you&gt;</b>!</p><a rel="nofollow noopener">click</a><a href="https://x.ua/?a=1&amp;b=&quot;2&quot;" rel="nofollow noopener">docs</a><a rel="nofollow noopener">sneaky</a><i>kept</i><br><a href="mailto:hi@x.ua" rel="nofollow noopener">mail</a>
```
