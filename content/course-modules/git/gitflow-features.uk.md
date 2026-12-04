## Функціональність від початку до кінця звичайним Git

Для Git Flow не потрібен жоден додатковий інструмент: це набір домовленостей поверх звичайних команд.

```bash
# початок: від найсвіжішої develop
git switch develop
git pull
git switch -c feature/cart develop

# робота
git add . && git commit -m "Add cart"
git commit -am "Add checkout button"
git push -u origin feature/cart          # поділитися, відкрити pull request у develop

# завершення: злиття в develop комітом злиття
git switch develop
git pull
git merge --no-ff feature/cart           # "Merge branch 'feature/cart' into develop"
git push
git branch -d feature/cart
git push origin --delete feature/cart
```

```text
develop   ●───────────────●   ◄── Merge branch 'feature/cart' into develop
           \             /
feature     ●──────────●
          Add cart   Add checkout button
```

## Навіщо --no-ff

Без нього функціональність, для якої `develop` не рухалася, злилася б через fast-forward, і її коміти виглядали б як звичайні коміти `develop`. З комітом злиття `git log --first-parent develop` читається як список функціональностей, а `git revert -m 1 <merge>` прибирає цілу функціональність, якщо її треба вилучити з релізу.

## Як тримати функціональність актуальною

Довгі функціональності відходять від `develop`. Регулярно підтягуйте `develop`:

```bash
git switch feature/cart
git merge develop            # безпечно, навіть якщо гілка спільна
# або для приватної гілки:
git rebase develop           # лінійно, потім git push --force-with-lease
```

## Практичні правила

- **Одна функціональність = одна гілка = одна задача.** Називайте за задачею: `feature/4821-credit-limit`.
- **Тримайте функціональності малими**: дні, а не місяці. Діліть великі історії.
- **Функціональності зливаються лише в `develop`**, ніколи в `main` чи гілку релізу.
- **Не починайте функціональність від іншої функціональності** без потреби; якщо доводиться, спершу злийте базову.
- **Видаляйте злиті гілки.** Коміт злиття зберігає історію.

## Pull request у Git Flow

У GitHub чи Azure DevOps фінальне злиття ви рідко робите самі: ви відкриваєте PR з `feature/cart` **у `develop`**, і його завершення з варіантом «merge (no fast-forward)» дає той самий коміт злиття `--no-ff`. Зробіть `develop` типовою ціллю PR у репозиторії, щоб ніхто випадково не відкривав PR функціональностей у `main`.

## bugfix/*

Баги, знайдені в `develop` до релізу, виправляють так само, як функціональності, у гілках `bugfix/…` (git-flow AVH) або `feature/fix-…`. Лише баги **продакшену** використовують гілки hotfix.
