## Стани

Їх змінює скрипт разом із виглядом:

| Атрибут | Де |
| --- | --- |
| `aria-expanded="true/false"` | на **кнопці**, що щось відкриває |
| `aria-controls="id"` | що саме вона відкриває |
| `aria-pressed` | кнопка-перемикач: «Жирний» |
| `aria-selected` | вкладка, варіант |
| `aria-current="page"` | поточний пункт: сторінка, крок (`step`), дата |
| `aria-sort="ascending"` | відсортована колонка, на `th` |
| `aria-invalid`, `aria-busy`, `aria-disabled` | помилка, завантаження, вимкнено |

```html
<button type="button" aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>…</ul>
```

## Живі області

У кутку з'явилося повідомлення. Зряча людина його бачить, незряча про нього не знає. Жива область заговорить сама:

| Що | Коли говорить |
| --- | --- |
| `role="status"` (`aria-live="polite"`) | у паузі: «Saved», «12 found» |
| `role="alert"` (`aria-live="assertive"`) | перебиває: помилки |
| `<output>` | результат обчислення, чемно |
| `role="log"` | чат: лише нове |

Область має бути на сторінці **заздалегідь**, порожня; текст у неї кладе скрипт.

## Вкладки

```html
<div role="tablist" aria-label="Product">
  <button role="tab" id="t1" aria-selected="true" aria-controls="p1">Description</button>
  <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Reviews</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1">…</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" hidden>…</div>
```

Скрипт рухає фокус стрілками. Готові зразки всіх віджетів: *ARIA Authoring Practices Guide* (APG).
