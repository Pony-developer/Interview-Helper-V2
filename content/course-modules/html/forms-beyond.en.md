## A field far from its form

The attribute `form` connects a field or a button with a form by `id`, wherever it stands. It saves you when a form can't wrap everything, for example, in a table:

```html
<form id="row-7" action="/save" method="post"></form>

<tr>
  <td><input name="price" form="row-7"></td>
  <td><button form="row-7">Save</button></td>
</tr>
```

## Several buttons

The pressed button is also sent if it has a `name`:

```html
<button name="action" value="save">Save</button>
<button name="action" value="delete">Delete</button>
```

The server gets `action=save` or `action=delete`. Besides, a button may have its own `formaction`, `formmethod`, `formnovalidate`, `formtarget`.

Enter in a field presses the **first** submit button in the code. So the dangerous one shouldn't be first.

## Lists of values

`name="tag"` on several fields sends `tag=a&tag=b`. Many servers understand `items[0].name` and `items[1].name` (ASP.NET) or `items[]` (PHP).

## Steps

A long form is divided into steps. Each step is a `fieldset` with a `legend`, the unnecessary ones are `hidden` **and** `disabled`: otherwise an invisible `required` field won't let the form go, and the browser can't even show where the error is.

## readonly, disabled, hidden

| | Seen | Can be focused | Sent | Checked |
| --- | --- | --- | --- | --- |
| `readonly` | yes | yes | yes | no |
| `disabled` | yes | no | no | no |
| `type="hidden"` | no | no | yes | no |

`readonly` doesn't work for `select`, checkboxes and radios.

## dirname

`<input name="comment" dirname="comment.dir">` sends the direction of the text as well: `comment.dir=rtl`.
