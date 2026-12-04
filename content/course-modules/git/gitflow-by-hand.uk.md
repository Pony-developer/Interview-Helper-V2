У репозиторії магазину вже є `main` і `develop` (ви на `develop`). Зробіть одну функціональність за Git Flow **звичайними командами Git** (без інструмента `git flow`):

1. Почніть `feature/cart` від `develop`.
2. Створіть `cart.js` з рядком `cart` і закомітьте як `Add cart`.
3. Допишіть рядок `checkout` і закомітьте як `Add checkout button`.
4. Завершіть функціональність за Git Flow: злийте її в `develop` **комітом злиття** (типове повідомлення Git `Merge branch 'feature/cart' into develop`) і видаліть гілку.

**Мета:** `develop` закінчується `Merge branch 'feature/cart' into develop` (батьки: `Initial commit` і `Add checkout button`); `main` досі вказує на `Initial commit`; лишаються тільки `main` і `develop`; HEAD на `develop`; робоча тека чиста.
