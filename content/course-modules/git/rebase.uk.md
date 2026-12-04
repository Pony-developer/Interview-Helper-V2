`git rebase` переносить низку комітів на нову основу, **відтворюючи** їх по одному.

```text
до:      A ◄── B ◄── E   ◄── main
               ▲
               └── C ◄── D   ◄── feature (HEAD)

git rebase main

після:   A ◄── B ◄── E ◄── C' ◄── D'   ◄── feature (HEAD)
                     ▲
                    main
```

Git бере коміти, що є у `feature`, але немає в `main` (`C`, `D`), переходить на `main` і застосовує кожну зміну знову як новий коміт (`C'`, `D'`). Ті самі зміни, ті самі повідомлення, **нові ідентифікатори**, нові батьки. Старі `C` і `D` лишаються в reflog.

## Навіщо rebase?

- **Лінійна історія**: після rebase `main` може зробити fast-forward до `feature`; без коміту злиття, `git log` читається як розповідь.
- **Актуальна гілка**: ви тестуєте свою роботу поверх найсвіжішої `main` перед pull request.
- **Простіший review**: diff у PR містить лише ваші зміни.

```bash
git switch feature/cart
git rebase main
git switch main
git merge feature/cart        # fast-forward
```

## Конфлікти під час rebase

Кожен відтворюваний коміт може дати конфлікт, як і merge. Git зупиняється на цьому коміті:

```text
CONFLICT (content): Merge conflict in cart.js
error: could not apply 1e2f3a4... Add cart
hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
```

```bash
# редагуємо cart.js
git add cart.js
git rebase --continue     # наступний коміт
git rebase --skip         # повністю відкинути цей коміт
git rebase --abort        # усе назад, як було до rebase
```

Під час rebase «ours» — гілка, яку перебудовують (main + уже відтворене), а «theirs» — коміт, який застосовують: навпаки до того, що можна очікувати.

## Золоте правило

**Ніколи не робіть rebase комітів, які вже є в інших людей.** Rebase створює нові коміти; якщо `C` і `D` запушено й колега будував на них, ваші історії більше не збігаються, і він отримає дубльовані коміти й конфлікти.

Безпечно: ваші локальні коміти, ваша власна гілка функціональності до push (або, з `--force-with-lease`, після), якщо ніхто інший на ній не працює.
Небезпечно: `main`, `develop`, гілки релізів, будь-яка гілка, з якої хтось робить pull.

## Merge чи rebase?

| | merge | rebase |
|---|---|---|
| історія | правдивий запис із комітами злиття | лінійна, переписана |
| ідентифікатори комітів | без змін | нові |
| конфлікти | розв'язуються один раз | можливо, для кожного відтвореного коміту |
| безпечно для спільних гілок | так | ні |

Поширене правило команди: **свою приватну гілку перебазовуйте на цільову, щоб бути актуальним; у спільну гілку зливайте (або squash/rebase-merge через PR).**

## Корисні форми

```bash
git rebase main feature/cart          # перейти на feature/cart і перебазувати її на main
git rebase --onto main dev feature    # перенести коміти dev..feature на main
git pull --rebase                     # fetch + rebase локальних комітів на віддалену гілку
```

`--onto` розв'язує «я відгалузився не від тієї гілки»: бере коміти після `dev` і пересаджує їх на `main`.
