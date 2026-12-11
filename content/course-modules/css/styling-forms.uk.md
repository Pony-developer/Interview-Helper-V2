Почніть зі скидання, бо поля не успадковують шрифт:

```css
input, select, textarea, button { font: inherit; color: inherit; }
```

Шрифт у полях щонайменше **16px**, щоб iPhone не збільшував сторінку під час фокуса.

## Поле

```css
.field { display: grid; gap: 4px; }
.field input {
  padding: 10px 12px;
  border: 1px solid gray;
  border-radius: 8px;
}
.field input:focus-visible {
  outline: 2px solid teal;
  border-color: teal;
}
.field input:user-invalid { border-color: crimson; }
```

`:invalid` діє одразу, тож порожнє обов'язкове поле червоне ще до того, як людина щось набрала. `:user-invalid` чекає, поки вона закінчить. Placeholder — не підпис: він зникає, щойно починаєш писати.

## Прапорці та перемикачі

Лише колір? Один рядок для прапорців, перемикачів, повзунків і смуг поступу:

```css
:root { accent-color: teal; }
```

Повністю власний:

```css
.check {
  appearance: none;
  width: 20px;
  height: 20px;
  border: 2px solid gray;
  border-radius: 4px;
}
.check:checked { background: teal; border-color: teal; }
```

`appearance: none` прибирає системний вигляд, але лишає справжній прапорець: пробіл працює, екранні читачі його розуміють. Ніколи не замінюйте його на `div`.

## Псевдокласи для форм

`:checked`, `:indeterminate`, `:required`, `:optional`, `:placeholder-shown` (поле порожнє), `:read-only`, `:in-range`, `:out-of-range`, `:default`.

`field-sizing: content` дає `textarea` рости разом із текстом (поки не в усіх браузерах).
