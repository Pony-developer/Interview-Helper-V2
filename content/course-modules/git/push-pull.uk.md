## push

```bash
git push -u origin feature/faq   # перший push гілки: опублікувати й задати upstream
git push                         # далі: запушити поточну гілку в її upstream
git push origin main             # явно вказати remote і гілку
git push origin HEAD             # «поточна гілка під тією самою назвою на сервері»
```

`-u` (`--set-upstream`) записує `origin/feature/faq` як **upstream** гілки. Відтоді `git push`, `git pull` і `git status` знають, куди належить гілка. Без upstream звичайний `git push` падає з підказкою:

```text
fatal: The current branch feature/faq has no upstream branch.
To push the current branch and set the remote as upstream, use

    git push --set-upstream origin feature/faq
```

(`git config --global push.autoSetupRemote true` змушує перший `git push` робити це за вас.)

## Відхилені push

Push проходить, лише якщо він робить **fast-forward** гілки сервера. Якщо хтось запушив тим часом:

```text
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'https://git.example.com/team/docs.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. … use 'git pull' before pushing again.
```

Git відмовляється викидати коміт вашого колеги. Спершу інтегруйте його, потім пуште знову. **Не** хапайтеся за `--force`.

## pull = fetch + інтеграція

```bash
git pull               # fetch, потім merge або rebase upstream у вашу гілку
git pull --rebase      # перенести локальні коміти поверх серверних (лінійна історія)
git pull --no-rebase   # merge (створює коміт злиття, якщо коміти є з обох боків)
git pull --ff-only     # лише fast-forward; помилка, якщо є локальні коміти
```

```text
merge:   A ◄── B ◄── L ◄── M        rebase:   A ◄── B ◄── T ◄── L'
               ▲        /                                 (T = коміт колеги)
               └── T ◄─┘
```

Щоб оновити свою гілку серверною версією **тієї самої** гілки, зазвичай найкраще `pull --rebase`: без беззмістовних комітів «Merge branch 'main' of …». Починаючи з Git 2.33, коли нові коміти є з обох боків, а ви не обрали поведінку, Git зупиняється й питає:

```text
hint: You have divergent branches and need to specify how to reconcile them.
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
fatal: Need to specify how to reconcile divergent branches.
```

Задайте один раз: `git config --global pull.rebase true`.

Конфлікти під час `pull` розв'язуються так само, як конфлікти merge чи rebase (`git add`, потім `git commit` або `git rebase --continue`).

## Щоденний цикл

```bash
git switch main && git pull           # почати з найсвіжішої main
git switch -c feature/x               # працюємо…
git fetch && git rebase origin/main   # залишатися актуальним під час роботи
git push -u origin feature/x          # опублікувати, відкрити pull request
```

## Ahead і behind

`git status` і `git branch -vv` порівнюють вашу гілку з upstream **станом на останній fetch**:

```text
Your branch is ahead of 'origin/main' by 2 commits.         → push
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.   → pull
Your branch and 'origin/main' have diverged, and have 1 and 2 different commits each.  → pull (rebase/merge), потім push
```

Спершу виконайте `git fetch`, якщо хочете знати правду про сервер саме зараз.
