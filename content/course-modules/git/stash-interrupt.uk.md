Ви на `feature/menu` з незавершеною роботою: `menu.html` змінено, а `menu.css` — новий невідстежуваний файл. Раптом керівник помічає, що README в `main` каже `Wellcome`. Виправте це, не комітячи напівготове меню:

1. Відкладіть **усю** незакомічену роботу, разом із невідстежуваним `menu.css`.
2. Перейдіть на `main`, виправте помилку (`Wellcome` → `Welcome`) і закомітьте як `Fix welcome typo`.
3. Поверніться на `feature/menu` і відновіть свою роботу, залишивши список stash порожнім.

**Мета:** `main` закінчується `Fix welcome typo`; `feature/menu` не змінено (`Start the menu`); HEAD на `feature/menu`; `menu.html` знову змінений (не закомічений), а `menu.css` знову невідстежуваний; stash порожній.

Підказка: `sed -i 's/Wellcome/Welcome/' README.md` виправляє помилку.
