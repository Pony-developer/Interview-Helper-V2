У книгарні день релізу. Ви клонували командний репозиторій, ініціалізували git-flow і зробили гілку `feature/reviews` (два коміти). Тим часом колега запушив `Add sorting` у `develop` на сервері. Випустіть версію **2.1.0**:

1. Оновіть свою локальну `develop` роботою колеги.
2. Перебазуйте `feature/reviews` на оновлену `develop`, щоб функціональність лежала поверх `Add sorting`.
3. Завершіть функціональність через git flow (у ній два коміти, тож очікуйте коміт злиття).
4. Почніть реліз `2.1.0`, задайте `VERSION` рівним `2.1.0` і закомітьте як `Bump version to 2.1.0`.
5. Завершіть реліз із повідомленням тегу `Release 2.1.0`.
6. Запуште `main`, `develop` і теги.

**Мета:**

- `develop`: `Initial commit` → `Add search` → `Add sorting` → (злиття функціональності) `Merge branch 'feature/reviews' into develop`, другий батько якого — `Show review stars` (після `Add book reviews`, обидва поверх `Add sorting`) → `Merge tag '2.1.0' into develop`;
- `main`: `Initial commit` → `Merge branch 'release/2.1.0'` з тегом `2.1.0` (анотований, «Release 2.1.0»), з `Bump version to 2.1.0` на боці релізу;
- в `origin` такі самі `main`, `develop` і тег; гілок `feature/*` і `release/*` не лишилося; HEAD на `develop`; робоча тека чиста.

Завдання варте 10 балів. Ідіть крок за кроком і стежте за графом.
