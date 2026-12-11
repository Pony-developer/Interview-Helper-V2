## popover: меню чи підказка

```html
<button type="button" popovertarget="profile">Profile</button>
<div id="profile" popover>
  <a href="/settings">Settings</a>
</div>
```

Відкривається кліком, закривається через Esc або кліком поза ним і стоїть над усім. Без JavaScript.

- `popover` (або `"auto"`): відкриття одного закриває інші;
- `popover="manual"`: закривається лише кнопкою, для сповіщень;
- `popovertargetaction="hide"` на кнопці: лише закриває.

| | модальний `dialog` | `popover` |
| --- | --- | --- |
| Сторінка позаду | недоступна | доступна |
| Клік поза ним | не закриває | закриває |
| Для чого | питання, форми | меню, підказки |

## progress і meter

```html
<label>Upload <progress value="70" max="100">70%</progress></label>
<label>Disk <meter value="90" max="100" low="60" high="80" optimum="20">90 GB</meter></label>
```

`progress` — скільки завдання виконано; без `value` він просто біжить: «працюю, зачекайте». `meter` — вимір у відомих межах: диск, рейтинг, надійність пароля. `low`, `high` та `optimum` змінюють його колір.

## inert та інші

| Атрибут | Що робить |
| --- | --- |
| `inert` | блок не можна клікнути, сфокусувати чи прочитати: сторінка за саморобним вікном |
| `contenteditable` | текст можна редагувати |
| `draggable="true"` | можна перетягувати |
| `spellcheck`, `translate="no"` | перевірка, переклад |
| `title` | підказка для миші; **недоступна** на телефоні та з клавіатури |
