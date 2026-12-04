`git log` показує коміти від найновішого, починаючи з поточного коміту й ідучи по батьках до самого початку.

```text
commit 3f2a9c1e5b... (HEAD -> main, origin/main)
Author: Olena Koval <olena@contoso.com>
Date:   Tue Dec 1 10:24:00 2026 +0200

    Fix rounding of order totals in the cart
```

## Повсякденні види

```bash
git log --oneline                    # по рядку на коміт
git log --oneline --graph --all      # усі гілки у вигляді графа
git log -5                           # лише останні 5
git log --stat                       # які файли змінив кожен коміт
git log -p                           # повні патчі
```

`--graph --all` варто запам'ятати. Він показує, як гілки розходяться й сходяться:

```text
*   7c1d2e0 (HEAD -> main) Merge branch 'feature/cart'
|\
| * 4a9b8c7 (feature/cart) Show cart total
| * 1e2f3a4 Add cart
* | 9d8e7f6 Add license
|/
* 0a1b2c3 Initial commit
```

Кожна `*` — коміт; лінії — зв'язки з батьками. Мітки в дужках — **посилання** (refs): гілки, теги, `HEAD`, віддалені гілки.

## Фільтри

```bash
git log --author="Olena"             # за автором
git log --grep="rounding"            # за словами в повідомленні
git log --since="2 weeks ago"        # за датою (також --until)
git log -- src/Plugins/              # лише коміти, що чіпали шлях
git log -S "CalculateTotal"          # коміти, що додали чи прибрали цей текст ("pickaxe")
git log --merges / --no-merges       # лише злиття / без злиттів
git log --first-parent main          # власна історія main: злиття без комітів функціональностей
```

## Діапазони

```bash
git log main..feature      # є у feature, ще немає в main  («що принесе цей PR?»)
git log feature..main      # є в main, бракує у feature («що я пропустив?»)
git log main...feature     # є в одній, але не в обох
git log origin/main..main  # локальні коміти, які ще не запушено
```

`A..B` означає «досяжне з B, але не з A». Це найкорисніше запитання до Git перед злиттям чи push.

## Форматування

```bash
git log --pretty=format:"%h %an %ar %s"
```

`%h` короткий хеш, `%an` автор, `%ar` відносна дата, `%s` заголовок. Улюблений формат часто кладуть в аліас (`git lg`).

## Споріднені команди

- `git show <commit>`: один коміт із патчем (наступна лекція).
- `git blame file`: хто й у якому коміті останнім змінив кожен рядок.
- `git shortlog -sn`: кількість комітів на автора — для release notes чи з цікавості.
