Колега зробив два коміти в `feature/report`, перейшов на `main`, а потім помилково виконав `git branch -D feature/report`. Гілку ніколи не пушили. Коміти ще не втрачено.

1. Подивіться `git reflog` і знайдіть останній коміт видаленої гілки (`Group report by month`).
2. Створіть знову гілку `feature/report`, що вказує на цей коміт. Залишайтеся на `main`.

**Мета:** `feature/report` знову існує з `Add sales report` і `Group report by month` поверх `Initial commit`; `main` не змінено; HEAD на `main`; робоча тека чиста.

Можна використати ідентифікатор коміту з reflog або посилання reflog на кшталт `HEAD@{1}`.
