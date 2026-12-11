Кожне поле мусить мати назву, яку бачать усі. Є два способи її дати:

```html
<!-- 1. for + id -->
<label for="email">Email</label>
<input id="email" name="email" type="email">

<!-- 2. Поле всередині підпису -->
<label>
  Email
  <input name="email" type="email">
</label>
```

Що це дає:

- клік по тексту ставить курсор у поле: особливо корисно для крихітних прапорців;
- екранний читач каже, що вводити;
- голосове керування розуміє «натисни Email».

`for` посилається на `id`, а не на `name`. В одного поля може бути кілька підписів, але в підпису завжди одне поле.

## placeholder — не підпис

`placeholder="Email"` зникає після першої літери, він блідий, і прочитають його не всі. Він лише для **прикладу**: `placeholder="name@example.com"`.

## Коли для підпису немає місця

Поле пошуку біля лупи? Візьміть `aria-label="Search"`. Його чути, але не видно, тож видимий підпис кращий.

## Підказка

```html
<label for="pass">Password</label>
<input id="pass" type="password" aria-describedby="pass-hint">
<p id="pass-hint">At least 8 characters.</p>
```

`aria-describedby` додає підказку після назви: «Password, поле, at least 8 characters».

## Група

Кілька радіокнопок чи прапорців, що відповідають на одне питання, обгортають у `<fieldset>` з `<legend>`: інакше незрозуміло, до чого «Так» і «Ні».
