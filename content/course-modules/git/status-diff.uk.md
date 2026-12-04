## git status

Виконуйте її постійно: вона безкоштовна й показує, де ви є.

```text
On branch feature/cart
Your branch is ahead of 'origin/feature/cart' by 1 commit.

Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	new file:   cart.js

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   README.md

Untracked files:
	notes.txt
```

Читайте згори донизу: гілка, її стан відносно віддаленої, потім три області. Git навіть підказує команду, що переносить зміну в будь-який бік.

### Короткий формат

```bash
git status -s      # або -sb, щоб додати рядок із гілкою
```

```text
## feature/cart...origin/feature/cart [ahead 1]
A  cart.js
 M README.md
MM app.js
?? notes.txt
```

Дві колонки: **ліва** — індекс, **права** — робоча тека. `A` додано, `M` змінено, `D` видалено, `??` не відстежується, `UU` конфлікт. `MM` означає: частину змін додано в індекс, а після цього зроблено ще.

## git diff

```bash
git diff                 # робоча тека проти індексу: що ви НЕ додали в індекс
git diff --staged        # індекс проти останнього коміту: що БУДЕ закомічено (синонім --cached)
git diff HEAD            # робоча тека проти останнього коміту: усе
git diff main feature    # дві гілки (чи будь-які два коміти)
git diff --stat          # лише підсумок по файлах
git diff -- src/app.js   # обмежити шляхом
```

Як читати патч:

```diff
diff --git a/prices.txt b/prices.txt
--- a/prices.txt
+++ b/prices.txt
@@ -1,3 +1,3 @@
 apple 10
-bread 25
+bread 27
 milk 30
```

`---` — стара версія, `+++` — нова. `@@ -1,3 +1,3 @@` означає, що фрагмент починається з рядка 1 і має 3 рядки в обох версіях. Рядки з `-` видалено, з `+` додано, пробіл — незмінний контекст.

Часта несподіванка: після `git add` команда `git diff` нічого не показує. Зміна вже в індексі, тож дивіться `git diff --staged`.

## Перед кожним комітом

```bash
git status
git diff --staged
```

Дві секунди, що ловлять забутий `console.log`, секрет у конфігураційному файлі й незавершений рефакторинг, якому не місце в цьому коміті.
