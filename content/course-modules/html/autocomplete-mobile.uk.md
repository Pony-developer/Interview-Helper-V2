Люди ненавидять заповнювати форми. Браузер уже знає їхнє ім'я, адресу й картку: підкажіть йому, де що.

```html
<input name="email" type="email" autocomplete="email">
<input name="tel" type="tel" autocomplete="tel">
<input name="pass" type="password" autocomplete="new-password">
```

| `autocomplete` | Що це |
| --- | --- |
| `name`, `given-name`, `family-name` | повне ім'я, ім'я, прізвище |
| `email`, `tel`, `username` | |
| `current-password` | пароль для входу |
| `new-password` | новий: браузер запропонує надійний |
| `one-time-code` | код з SMS: телефон підкаже його сам |
| `street-address`, `address-level2` (місто), `postal-code`, `country` | адреса |
| `cc-number`, `cc-exp`, `cc-csc`, `cc-name` | картка |
| `bday` | дата народження |
| `off` | не підказувати (для паролів браузери його ігнорують) |

Можна уточнити чия: `autocomplete="shipping street-address"` або `billing postal-code`.

Це не лише зручність: для особистих даних ці значення вимагає стандарт доступності WCAG 1.3.5.

## Клавіатура

| Атрибут | Що робить |
| --- | --- |
| `inputmode="numeric"` | цифри |
| `enterkeyhint="search"` | слово на клавіші Enter: `go`, `done`, `next`, `send` |
| `autocapitalize="none"` | без великої літери: для логінів |
| `spellcheck="false"` | без червоного підкреслення: для кодів та імен |

## autofocus

Одне поле на сторінці може мати `autofocus`. Він добрий на сторінці пошуку чи входу й поганий деінде: сторінка прокручується сама, а екранний читач пропускає все, що вище.

## Не забороняйте вставляти

`onpaste="return false"` у полі пароля вбиває менеджери паролів, і люди вибирають `123456`.
