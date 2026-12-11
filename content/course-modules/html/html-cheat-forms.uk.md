## Зразок поля

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" required
       autocomplete="email" aria-describedby="email-hint">
<p id="email-hint">We'll send the receipt here</p>
```

## Яке поле вибрати

| Дані | Розмітка |
| --- | --- |
| ім'я | `type="text" autocomplete="name"` |
| пошта | `type="email" autocomplete="email"` |
| телефон | `type="tel" autocomplete="tel"` |
| новий пароль | `type="password" autocomplete="new-password" minlength="8"` |
| код з SMS | `inputmode="numeric" autocomplete="one-time-code"` |
| ціна | `type="number" min="0" step="0.01"` |
| кількість | `type="number" min="1"` |
| картка, індекс | `inputmode="numeric" pattern="…"` |
| дата | `type="date" min="…"` |
| довгий текст | `<textarea maxlength="…">` |
| один із 2–5 | радіокнопки у `fieldset` |
| один із багатьох | `<select>` |
| кілька | прапорці у `fieldset` |
| так або ні | один прапорець |
| файл | `type="file" accept="…"` + `enctype="multipart/form-data"` |

## Шаблони

| Що | `pattern` |
| --- | --- |
| 5 цифр | `\d{5}` |
| український телефон | `\+380\d{9}` |
| місяць/рік | `(0[1-9]\|1[0-2])/\d{2}` |
| латинські літери й цифри | `[A-Za-z0-9]+` |
| щонайменше одна цифра | `.*\d.*` |

## Перевірка перед релізом

- [ ] кожне поле має `name` і підпис;
- [ ] GET для читання, POST для змін;
- [ ] групи — у `fieldset` + `legend`;
- [ ] кнопки, що не надсилають, мають `type="button"`;
- [ ] помилки — текстом, пов'язані з полями;
- [ ] працює з клавіатури й на телефоні;
- [ ] сервер перевіряє все ще раз.
