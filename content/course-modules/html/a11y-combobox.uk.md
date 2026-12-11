Пошук із підказками, як у Google. Поле `City` має роль combobox; список підказок відкрито, у ньому два варіанти: `Kyiv` і `Kharkiv`; перший активний (фокус лишається в полі).

Потрібні: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`; список — `listbox` із `option`, активний — вибраний. Власні підказки браузера не мають заважати.
