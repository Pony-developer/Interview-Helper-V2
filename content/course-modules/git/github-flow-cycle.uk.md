Пройдіть один повний цикл GitHub flow на клонованому репозиторії документації. У симуляторі немає вебінтерфейсу, тож ви гратимете обидві ролі: розробника й кнопки «Complete pull request» (коміт злиття в `main`).

1. Створіть `feature/readme-badges`, допишіть у `README.md` рядок `![build](badge.svg)` і закомітьте як `Add build badge`.
2. Опублікуйте гілку з upstream (у цей момент ви відкрили б pull request).
3. «Завершіть PR»: на `main` злийте гілку **комітом злиття** (`Merge branch 'feature/readme-badges'`) і запуште `main`.
4. Видаліть гілку **на сервері** й локально.

**Мета:** `main` і `origin/main` закінчуються `Merge branch 'feature/readme-badges'` (батьки: `Initial commit` і `Add build badge`); `README.md` містить обидва рядки; `feature/readme-badges` немає ні локально, ні в `origin`; HEAD на `main`; робоча тека чиста.
