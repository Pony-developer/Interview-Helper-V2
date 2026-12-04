`main` магазину вже запушено в `origin`, і колеги нею користуються. Коміт `Change checkout button color` зробив кнопку невидимою. Після нього йде `Add FAQ page`, який має лишитися.

1. Скасуйте `Change checkout button color` **без переписування історії**, лишивши типове повідомлення revert від Git.
2. Запуште `main` в `origin`.

**Мета:** `main` (і `origin/main`) закінчуються новим комітом `Revert "Change checkout button color"` (типове повідомлення Git з рядком «This reverts commit …»), що повертає `checkout.css` до `button: blue`; чотири попередні коміти не змінено; робоча тека чиста.

Підказка: `git revert --no-edit <commit>`; знайдіть коміт через `git log --oneline`.
