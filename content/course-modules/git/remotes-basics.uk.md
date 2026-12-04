**Віддалений репозиторій** (remote) — інша копія репозиторію, зазвичай на сервері, з якою ви обмінюєтеся комітами. За домовленістю той, з якого ви клонували, називається `origin`.

## Клонування

```bash
git clone https://dev.azure.com/contoso/crm/_git/crm-solutions
git clone git@github.com:contoso/crm-solutions.git my-folder
```

`clone` завантажує всі коміти, створює remote `origin`, створює **віддалені гілки відстеження** для кожної гілки сервера (`origin/main`, `origin/develop`…) і одну локальну гілку — за замовчуванням (`main`), що **відстежує** `origin/main`.

HTTPS використовує Git Credential Manager (вхід через браузер, токени); SSH — пару ключів, яку ви додаєте до акаунта. Підходить будь-який варіант; дотримуйтеся політики вашої організації.

## Віддалені гілки відстеження

```text
ваш клон                           сервер (origin)
────────                           ───────────────
main          ◄── ваша, рухається, коли ВИ комітите/зливаєте
origin/main   ◄── закладка на   main сервера, рухають її лише fetch/pull/push
```

`origin/main` для вас лише для читання: ви ніколи на ній не комітите. Вона відповідає на питання «як виглядав сервер, коли я востаннє з ним говорив?». Сама вона **не** оновлюється.

```bash
git branch -r               # віддалені гілки відстеження
git branch -vv              # яка локальна гілка яку відстежує, і ahead/behind
git remote -v               # віддалені репозиторії та їхні URL
git remote show origin      # докладний стан одного remote
```

## fetch: завантажити, не чіпаючи вашої роботи

```bash
git fetch                   # оновити origin/* із сервера
git fetch --prune           # і прибрати origin/*, видалені на сервері
git fetch --all             # усі remote
```

`fetch` ніколи не змінює ваших локальних гілок і робочої теки. Він завжди безпечний. Після нього порівняйте:

```bash
git log --oneline main..origin/main    # що є на сервері й немає у вас
git log --oneline origin/main..main    # що є у вас і немає на сервері
git status                             # "Your branch is behind 'origin/main' by 2 commits"
```

## Робота з гілкою сервера

```bash
git switch feature/api          # локальної feature/api немає, але є origin/feature/api:
                                # Git створює її з відстеженням origin/feature/api
git switch -c fix origin/main   # нова гілка від main сервера
```

## Керування remote

```bash
git remote add upstream https://github.com/original/project.git   # наприклад, джерело форку
git remote rename origin old-origin
git remote set-url origin git@github.com:contoso/crm-solutions.git
git remote remove upstream
```

Форки зазвичай мають два remote: `origin` (ваш форк, куди ви пушите) і `upstream` (оригінал, з якого ви робите fetch).

## Ментальна модель

Уявіть три види гілок: **локальна** (`main`), **віддалена гілка відстеження** (`origin/main`, ваш останній знімок сервера) і **власна гілка сервера**. `fetch` оновлює середню із сервера; `merge`/`rebase` (або `pull`) рухає локальну; `push` оновлює сервер і середню.
