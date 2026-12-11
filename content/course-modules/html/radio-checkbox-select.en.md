| You need | Element |
| --- | --- |
| one of 2–5 options | radios |
| any number of options | checkboxes |
| yes or no | one checkbox |
| one of many | `<select>` |
| one's own value with hints | `<input list>` + `<datalist>` |

## Radios

The same `name` makes them a group, where only one is chosen. `value` is what will be sent:

```html
<fieldset>
  <legend>Delivery</legend>
  <label><input type="radio" name="delivery" value="courier" checked> Courier</label>
  <label><input type="radio" name="delivery" value="post"> Post office</label>
</fieldset>
```

Tab enters the group, arrows move inside it. Without `value` the word `on` is sent.

## Checkboxes

Several with one `name` send several pairs: `tag=red&tag=blue`. An unchecked one sends **nothing**, not "no".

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

The first option with an empty value is for "not chosen yet": together with `required` it doesn't let you pass. `multiple` allows several, but it's inconvenient; better checkboxes.

## datalist

```html
<label for="tea">Tea</label>
<input id="tea" name="tea" list="teas">
<datalist id="teas">
  <option value="Green"></option>
  <option value="Black"></option>
</datalist>
```

These are hints: the person can type their own.

## fieldset

`<fieldset>` + `<legend>` (the first child) is a group with a name. `<fieldset disabled>` switches off all the fields inside at once.
