Колеги злили pull request для `feature/search` на сервері **через squash** (у `main` потрапив `Add search page (#12)`) і видалили там гілку. У вашому клоні досі є локальна гілка `feature/search` і застаріла `origin/feature/search`.

1. Оновіть віддалені гілки відстеження **й приберіть ті, що видалені на сервері**.
2. Подивіться `git branch -vv`: ваша локальна `feature/search` тепер відстежує гілку зі станом «gone».
3. Видаліть локальну `feature/search` (робота вже в `main` як squash-коміт, тож безпечний `-d` її не прийме).
4. Оновіть свою `main` до `origin/main`.

**Мета:** немає ні `feature/search`, ні `origin/feature/search`; `origin/feature/api` на місці; `main` вказує на `Add search page (#12)`, як і `origin/main`; HEAD на `main`; робоча тека чиста.
