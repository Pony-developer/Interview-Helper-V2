Розширення командного рядка **git-flow** загортає домовленості Git Flow у короткі команди. Підтримувана версія — **git-flow AVH Edition** (і її наступник *git-flow-next*); Git for Windows постачає її в комплекті, на macOS `brew install git-flow-avh`, на Linux `apt install git-flow`.

## Ініціалізація

```bash
git flow init        # питає назви гілок і префікси
git flow init -d     # прийняти значення за замовчуванням
```

```text
Branch name for production releases: [main]
Branch name for "next release" development: [develop]
Feature branches? [feature/]
Bugfix branches? [bugfix/]
Release branches? [release/]
Hotfix branches? [hotfix/]
Support branches? [support/]
Version tag prefix? []
```

Вона створює `develop` (від `main`), якщо її немає, зберігає відповіді в `.git/config` у секції `gitflow.*` і перемикається на `develop`. Поширений вибір — префікс тегу версії `v`, тоді релізи позначаються `v1.2.0`:

```bash
git config gitflow.prefix.versiontag v
```

## Функціональності

```bash
git flow feature start cart          # = git switch -c feature/cart develop
git flow feature publish cart        # = git push -u origin feature/cart
git flow feature finish cart         # злиття в develop, видалення гілки, перехід на develop
git flow feature list
```

`finish` зливає з `--no-ff`, **крім випадку, коли у функціональності рівно один коміт**: тоді git-flow робить fast-forward, бо коміт злиття навколо одного коміту нічого не додає (`finish --no-ff` примусово створює коміт злиття).

## Релізи

```bash
git flow release start 1.2.0
# змінити версію, фінальні виправлення, коміт
git flow release finish -m "Release 1.2.0" 1.2.0
git push origin main develop --tags
```

`release finish`:

1. зливає `release/1.2.0` у `main` (`--no-ff`);
2. створює анотований тег `1.2.0` на `main` (текст `-m` — повідомлення тегу; без нього git-flow відкриває редактор);
3. зливає назад у `develop` (AVH зливає **тег**, що дає `Merge tag '1.2.0' into develop`; оригінальний інструмент зливав гілку релізу);
4. видаляє гілку релізу й лишає вас на `develop`.

Корисні прапорці: `-k` зберегти гілку, `-n` без тегу, `-p` запушити все наприкінці, `-F` спершу зробити fetch.

## Hotfix

```bash
git flow hotfix start 1.2.1          # від main
# виправити, змінити версію, коміт
git flow hotfix finish -m "Hotfix 1.2.1" 1.2.1
```

Зливається в `main`, отримує тег, зливається назад у `develop` — або у відкриту гілку **релізу**, якщо така є (реліз донесе виправлення в `develop`, коли завершиться).

## Коли finish натрапляє на конфлікт

`finish` — це послідовність злиттів, тож він може зупинитися на конфлікті. Розв'яжіть його як будь-яке злиття (`git add`, `git commit`), а потім **виконайте ту саму команду `finish` ще раз**: git-flow пропустить уже зроблені кроки й продовжить.

## Інструмент чи звичайний Git?

Інструмент прибирає помилки з повторюваного процесу й забезпечує правила. Але все, що він робить, — звичайний Git, який ви маєте вміти виконати вручну: на build-серверах, у командах на pull request (де фінальне злиття відбувається на сервері) чи коли інструмент не встановлено. У цьому модулі практикуйте обидва способи.

> Симулятор реалізує поведінку git-flow AVH: `init`, `feature`, `bugfix`, `release`, `hotfix` зі `start`, `finish`, `publish`, `list`, `delete`.
