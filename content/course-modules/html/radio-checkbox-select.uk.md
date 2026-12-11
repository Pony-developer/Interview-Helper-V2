| Потрібно | Елемент |
| --- | --- |
| один із 2–5 варіантів | радіокнопки |
| скільки завгодно варіантів | прапорці |
| так або ні | один прапорець |
| один із багатьох | `<select>` |
| своє значення з підказками | `<input list>` + `<datalist>` |

## Радіокнопки

Однаковий `name` робить їх групою, де вибрано лише одну. `value` — те, що надішлеться:

```html
<fieldset>
  <legend>Delivery</legend>
  <label><input type="radio" name="delivery" value="courier" checked> Courier</label>
  <label><input type="radio" name="delivery" value="post"> Post office</label>
</fieldset>
```

Tab заводить у групу, стрілки рухають усередині. Без `value` надішлеться слово `on`.

## Прапорці

Кілька з одним `name` надсилають кілька пар: `tag=red&tag=blue`. Невибраний не надсилає **нічого**, а не «ні».

## select

```html
<label for="city">City</label>
<select id="city" name="city">
  <option value="">Choose a city</option>
  <optgroup label="West">
    <option value="lviv">Lviv</option>
  </optgroup>
  <optgroup label="South">
    <option value="odesa" selected>Odesa</option>
  </optgroup>
</select>
```

Перший варіант із порожнім значенням — «ще не вибрано»: разом із `required` він не пропустить далі. `multiple` дозволяє кілька, але незручний; краще прапорці.

## datalist

```html
<label for="tea">Tea</label>
<input id="tea" name="tea" list="teas">
<datalist id="teas">
  <option value="Green"></option>
  <option value="Black"></option>
</datalist>
```

Це підказки: людина може ввести своє.

## fieldset

`<fieldset>` + `<legend>` (перша дитина) — група з назвою. `<fieldset disabled>` вимикає всі поля всередині одразу.
