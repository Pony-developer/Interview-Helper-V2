`git rebase -i` дозволяє відредагувати низку комітів, перш ніж ними ділитися: змінити порядок, об'єднати, перейменувати, викинути. Так безладна гілка стає чистим pull request.

```bash
git rebase -i main          # коміти цієї гілки після main
git rebase -i HEAD~4        # останні чотири коміти
```

Git відкриває в редакторі **список дій** (todo list), від найстарішого:

```text
pick 1e2f3a4 Add login form
pick 7b8c9d0 Fix typo in login form
pick 4a5b6c7 Add password reset
pick 9d8e7f6 wip

# p, pick   = use commit
# r, reword = use commit, but edit the message
# e, edit   = use commit, but stop to amend it
# s, squash = meld into the previous commit, combine the messages
# f, fixup  = meld into the previous commit, keep only the previous message
# d, drop   = remove commit
```

Змініть дієслова й порядок, збережіть, закрийте:

```text
pick 1e2f3a4 Add login form
fixup 7b8c9d0 Fix typo in login form
pick 4a5b6c7 Add password reset
drop 9d8e7f6 wip
```

Результат: два чисті коміти, `Add login form` (з виправленням усередині) і `Add password reset`.

- **reword** зупиняється, щоб ви переписали повідомлення.
- **edit** зупиняється після застосування коміту, щоб ви змінили його через amend або розділили (`git reset HEAD~1`, потім кілька комітів), а далі `git rebase --continue`.
- Переставляння рядків змінює порядок комітів; видалення рядка викидає коміт.
- `git rebase --abort` у будь-який момент усе відновлює.

## Коміти fixup і --autosquash

Замість того щоб пам'ятати про редагування списку, позначайте виправлення старішого коміту одразу:

```bash
git commit --fixup 1e2f3a4          # повідомлення: "fixup! Add login form"
git commit --squash 1e2f3a4         # "squash! Add login form": поєднати повідомлення
git rebase -i --autosquash main     # список уже впорядковано за вас
```

З `--autosquash` Git ставить кожен коміт `fixup!`/`squash!` одразу після його цілі й задає дієслово. Вам лишається зберегти список. Задайте `git config --global rebase.autoSquash true`, щоб це працювало за замовчуванням.

Цей процес люблять рецензенти: під час review ви пушите коміти `fixup!`, щоб було видно, що змінилося; перед злиттям ви прибираєте їх через autosquash.

> Симулятор Git у цьому курсі не має редактора: `git rebase -i` застосовує список дій таким, яким його згенерував Git, а разом із `--autosquash` цього досить для процесу fixup. Для перестановки чи видалення комітів скористайтеся справжнім Git.

## Ті самі правила, що й для будь-якого rebase

Інтерактивний rebase створює нові коміти, тож діє золоте правило: прибирайте лише власну неопубліковану (або приватну) гілку. Після переписування вже запушеної гілки оновіть її через `git push --force-with-lease`.

## Розділення коміту

```text
edit 4a5b6c7 Add password reset and email templates
```

Коли Git зупиниться:

```bash
git reset HEAD~1                     # скасувати коміт, лишивши зміни в робочій теці
git add reset.html && git commit -m "Add password reset"
git add templates/ && git commit -m "Add email templates"
git rebase --continue
```
