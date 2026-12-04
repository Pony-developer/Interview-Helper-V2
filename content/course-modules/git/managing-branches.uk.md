## Перегляд із контекстом

```bash
git branch -v                 # останній коміт кожної гілки
git branch -vv                # плюс upstream і ahead/behind: [origin/main: ahead 2]
git branch --merged           # гілки, усі коміти яких є в HEAD: можна видаляти
git branch --no-merged        # гілки з роботою, якої немає в HEAD
git branch --merged main      # відносно іншої гілки
```

`--merged` — швидкий спосіб знайти застарілі гілки після спринту.

## Перейменування

```bash
git branch -m new-name                 # перейменувати поточну гілку
git branch -m old-name new-name        # перейменувати іншу гілку
git branch -M main                     # примусово: навіть поверх наявної назви
```

Перейменування локальне. Якщо гілку пушили, запуште нову назву й видаліть стару на сервері (`git push origin -u new-name`, `git push origin --delete old-name`); колегам доведеться переналаштувати свої клони.

## Видалення

```bash
git branch -d feature/search   # видалити, якщо злита
git branch -D experiment        # видалити, навіть якщо НЕ злита (відкидає її унікальні коміти)
```

`-d` вас захищає:

```text
error: the branch 'experiment' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D experiment'
```

«Злита» означає, що коміти гілки досяжні з поточної гілки (або з її upstream). Після **squash-злиття** чи **rebase-злиття** на сервері коміти в main — це нові копії, тож `-d` відмовить, хоча робота вже там; саме тоді `-D` — правильний інструмент.

Не можна видалити гілку, на якій ви стоїте: спершу перейдіть на іншу.

Видалення гілки прибирає лише мітку. Коміти ще деякий час досяжні через reflog, тож хибний `-D` можна скасувати (модуль «Скасування змін»).

## Віддалені гілки

```bash
git push origin --delete feature/search    # видалити на сервері
git fetch --prune                          # забути origin/…, видалені на сервері
git branch -dr origin/feature/search       # забути одну віддалену гілку відстеження вручну
```

## Звички прибирання

- Видаляйте гілки функціональності щойно після злиття (хостинги вміють робити це автоматично після завершення PR).
- Виконуйте `git fetch --prune` (або задайте `fetch.prune true`), щоб `git branch -a` не заповнювався привидами.
- Перед масовим видаленням перегляньте кандидатів через `git branch --merged main | grep -v main`.
