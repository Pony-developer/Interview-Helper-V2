## Перемикання з незакоміченими змінами

Git переносить ваші незакомічені зміни на іншу гілку, **коли це безпечно**: коли змінені вами файли однакові в обох гілках. Якщо в іншій гілці інша версія файлу, який ви змінили, Git відмовить, щоб не втратити роботу:

```text
error: Your local changes to the following files would be overwritten by checkout:
	prices.txt
Please commit your changes or stash them before you switch branches.
Aborting
```

Варіанти: закомітити роботу, сховати її через `git stash` (модуль «Stash») або відкинути через `git restore`. Ніколи не «виправляйте» це через `git switch -f`, якщо справді не хочете викинути зміни.

Невідстежувані файли теж переносяться, якщо в цільовій гілці немає відстежуваного файлу з такою самою назвою; інакше Git відмовить з «untracked working tree files would be overwritten».

## Туди й назад

```bash
git switch -              # попередня гілка (як cd -)
git switch main
```

## Від'єднаний HEAD

Можна перейти на коміт замість гілки:

```bash
git switch --detach 3f2a9c1     # або: git checkout 3f2a9c1 / git checkout v1.0
```

```text
HEAD is now at 3f2a9c1 Version 1
```

Тепер `HEAD` вказує **безпосередньо на коміт**, а не на гілку. Це «від'єднаний HEAD» (detached HEAD). Він ідеальний, щоб роздивитися, зібрати стару версію чи запустити тести на тегу.

Можна навіть комітити. Але жодна гілка за цими комітами не рухається:

```text
          C1 ◄── C2   ◄── main
           ▲
           └── X1 ◄── X2   ◄── HEAD   (без гілки!)
```

Перейдіть деінде — і на `X1`/`X2` більше ніщо не вказує. Git попереджає:

```text
Warning: you are leaving 2 commits behind, not connected to
any of your branches:

  9e8d7c6 Spike on version 1
  ...
If you want to keep them by creating a new branch, this may be a good time
to do so with:

 git branch <new-branch-name> 9e8d7c6
```

## Як зберегти коміти з від'єднаного HEAD

Перед тим як піти — дайте їм гілку.

```bash
git switch -c spike         # нова гілка просто тут, HEAD приєднується до неї
```

Уже пішли? Коміти досі існують; знайдіть їх у reflog (модуль «Скасування змін») і створіть там гілку:

```bash
git reflog
git branch spike 9e8d7c6
```

Коміти без посилань видаляє лише збирання сміття, за замовчуванням через тижні, тож час майже завжди є.

## Де від'єднаний HEAD з'являється сам

- Під час `git rebase` і `git bisect`: Git від'єднує HEAD, поки працює.
- У CI pipeline, які зазвичай беруть конкретний коміт.
- Після `git checkout <tag>`, щоб зібрати старий реліз.
