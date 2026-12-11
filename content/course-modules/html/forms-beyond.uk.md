## Поле далеко від своєї форми

Атрибут `form` пов'язує поле чи кнопку з формою за `id`, хоч де вони стоять. Виручає, коли форма не може обгорнути все, наприклад у таблиці:

```html
<form id="row-7" action="/save" method="post"></form>

<tr>
  <td><input name="price" form="row-7"></td>
  <td><button form="row-7">Save</button></td>
</tr>
```

## Кілька кнопок

Натиснута кнопка теж надсилається, якщо має `name`:

```html
<button name="action" value="save">Save</button>
<button name="action" value="delete">Delete</button>
```

Сервер дістане `action=save` або `action=delete`. Крім того, кнопка може мати власні `formaction`, `formmethod`, `formnovalidate`, `formtarget`.

Enter у полі натискає **першу** кнопку надсилання в коді. Тож небезпечна не має бути першою.

## Списки значень

`name="tag"` у кількох полів надсилає `tag=a&tag=b`. Багато серверів розуміють `items[0].name` і `items[1].name` (ASP.NET) або `items[]` (PHP).

## Кроки

Довгу форму ділять на кроки. Кожен крок — `fieldset` з `legend`, непотрібні — `hidden` **і** `disabled`: інакше невидиме поле `required` не пропустить форму, а браузер навіть не зможе показати, де помилка.

## readonly, disabled, hidden

| | Видно | Дістає фокус | Надсилається | Перевіряється |
| --- | --- | --- | --- | --- |
| `readonly` | так | так | так | ні |
| `disabled` | так | ні | ні | ні |
| `type="hidden"` | ні | ні | так | ні |

`readonly` не діє для `select`, прапорців і радіокнопок.

## dirname

`<input name="comment" dirname="comment.dir">` надсилає ще й напрямок тексту: `comment.dir=rtl`.
