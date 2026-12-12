Сторінку описано масивом елементів `{ id, tag, tabindex?, disabled?, hidden?, dialog? }`. Напишіть:

- `focusable(elements)`: id елементів, до яких доходить Tab, у порядку Tab. `a`, `button`, `input`, `select` і `textarea` фокусуються за замовчуванням; будь-що з `tabindex` 0 і більше — теж; елементи з `tabindex: -1`, `disabled` і `hidden` — ні. Елементи з додатним `tabindex` ідуть першими за зростанням, далі решта в порядку документа;
- `nextFocus(elements, current, shift)`: id, що отримає фокус після Tab (або Shift+Tab, коли `shift` — `true`). Якщо поточний елемент у відкритому діалозі (`dialog: true`), фокус лишається серед елементів діалогу, по колу.

## Очікуваний вивід

```text
[ 'skip', 'logo', 'card', 'name', 'save', 'cancel' ]
card cancel name
name cancel
```
