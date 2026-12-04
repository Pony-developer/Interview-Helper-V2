Git майже ніколи не видаляє коміт одразу. Коміти, на які більше не вказує жодна гілка (після reset, amend, rebase чи видалення гілки), тижнями лишаються в базі об'єктів. Знайти їх допомагає **reflog**.

## Що таке reflog

Щоразу, коли `HEAD` рухається (commit, switch, merge, rebase, reset, pull), Git записує рядок у `.git/logs/HEAD`:

```text
$ git reflog
4ab7cbb (HEAD -> main) HEAD@{0}: checkout: moving from feature/report to main
9e8d7c6 HEAD@{1}: commit: Group report by month
1e2f3a4 HEAD@{2}: commit: Add sales report
4ab7cbb (HEAD -> main) HEAD@{3}: checkout: moving from main to feature/report
4ab7cbb (HEAD -> main) HEAD@{4}: commit (initial): Initial commit
```

`HEAD@{n}` означає «де був HEAD n переміщень тому» і працює всюди, де очікують коміт. Кожна гілка теж має свій reflog: `git reflog show main`, `main@{1}`, навіть `main@{yesterday}`.

## Рецепти

**Скасувати невдалий reset чи rebase**

```bash
git reflog                       # знайти рядок перед помилкою
git reset --hard HEAD@{1}        # або ідентифікатор коміту з того рядка
git reset --hard ORIG_HEAD       # скорочення: reset/merge/rebase зберігають тут старий HEAD
```

**Відновити видалену гілку**

```bash
git branch -D feature/report     # ой
git reflog                       # знайти її останній коміт (наприклад, "commit: Group report by month")
git branch feature/report 9e8d7c6
```

**Відновити коміти з від'єднаного HEAD**

```bash
git reflog                       # шукайте рядки "commit:" після "checkout: moving from … to <sha>"
git switch -c rescued <sha>
```

**Знайти версію до amend**

```bash
git reflog                       # "commit (amend): …" — рядок нижче є оригіналом
git show HEAD@{1}
```

## Обмеження

- Reflog **локальний**: його не пушать і не клонують. Колега не відновить ваші втрачені коміти зі свого reflog.
- Записи застарівають: досяжні — через 90 днів, недосяжні — через 30 (`gc.reflogExpire`, `gc.reflogExpireUnreachable`). Потім `git gc` прибирає об'єкти.
- Він записує лише **коміти**. Зміни, які ніколи не комітили (стерті через `reset --hard` чи `restore`), там відсутні. Комітьте рано й часто.

## Останній засіб

Якщо навіть reflog зник, `git fsck --lost-found` показує «висячі» коміти й blob, що досі є в базі. Помилково викинутий stash теж часто можна знайти так.
