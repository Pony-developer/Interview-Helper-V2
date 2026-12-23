import type { ModuleDef } from "../types";
import { gitPractice, L, lecture, q, quiz } from "./shared";

export const branchesModule: ModuleDef = {
  slug: "branches",
  title: L("Branches", "Гілки"),
  slides: [
    lecture("branches-basics", L("What a branch really is", "Що насправді таке гілка")),
    gitPractice({
      slug: "feature-branch",
      title: L("Practice: Work on a feature branch", "Практика «Робота в гілці функціональності»"),
      setup: `git init
echo "# Shop" > README.md
git add . && git commit -m "Initial commit"
`,
      solution: `git switch -c feature/search
echo "search()" > search.js
git add search.js
git commit -m "Add search"
echo "highlight()" >> search.js
git commit -am "Highlight results"
git switch main
`,
      expectedOutput: "HEAD: main\nbranches:\n  feature/search -> #3\n  main -> #1\ncommits:\n  #3 \"Highlight results\"  <- #2  [~search.js]\n  #2 \"Add search\"  <- #1  [+search.js]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Shop\\n\"",
    }),
    lecture("switching", L("Switching branches and detached HEAD", "Перемикання гілок і від'єднаний HEAD")),
    gitPractice({
      slug: "detached-head-rescue",
      title: L("Practice: Save work done in detached HEAD", "Практика «Врятувати роботу з від'єднаного HEAD»"),
      setup: `git init
echo "v1" > app.txt
git add . && git commit -m "Version 1"
echo "v2" > app.txt
git commit -am "Version 2"
git checkout HEAD~1
echo "v1 + spike" > app.txt
git commit -am "Spike on version 1"
`,
      solution: `git status
git switch -c spike
git switch main
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #3\n  spike -> #2\ncommits:\n  #3 \"Version 2\"  <- #1  [~app.txt]\n  #2 \"Spike on version 1\"  <- #1  [~app.txt]\n  #1 \"Version 1\"  [+app.txt]\nworking tree: clean\nfiles at HEAD:\n  app.txt = \"v2\\n\"",
    }),
    lecture("managing-branches", L("Listing, renaming and deleting branches", "Перегляд, перейменування й видалення гілок")),
    gitPractice({
      slug: "tidy-branches",
      title: L("Practice: Tidy up the branches", "Практика «Наведіть лад у гілках»"),
      setup: `git init
echo "# Blog" > README.md
git add . && git commit -m "Initial commit"
git switch -c fix-typo
echo "# My Blog" > README.md
git commit -am "Fix title typo"
git switch main
git merge fix-typo
git switch -c experiment
echo "try" > idea.txt
git add . && git commit -m "Try an idea"
git switch main
git branch feature-login
`,
      solution: `git branch --merged
git branch -d fix-typo
git branch -D experiment
git branch -m feature-login feature/login
`,
      expectedOutput: "HEAD: main\nbranches:\n  feature/login -> #2\n  main -> #2\ncommits:\n  #2 \"Fix title typo\"  <- #1  [~README.md]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# My Blog\\n\"",
    }),
    quiz("branches-quiz", L("Branches check", "Перевірка: гілки"), [
      q(
        "branch-is",
        L("What is a branch in Git?", "Що таке гілка в Git?"),
        [
          L("A movable pointer (a ref) to a commit", "Рухомий вказівник (ref) на коміт"),
          L("A full copy of the project folder", "Повна копія теки проєкту"),
          L("A list of commits stored separately from main", "Список комітів, що зберігається окремо від main"),
          L("A server-side setting", "Налаштування на сервері"),
        ],
        "a",
      ),
      q(
        "head",
        L("What is `HEAD` normally?", "Чим зазвичай є `HEAD`?"),
        [
          L("A pointer to the current branch", "Вказівник на поточну гілку"),
          L("The newest commit in the repository", "Найновіший коміт у репозиторії"),
          L("The first commit of the project", "Перший коміт проєкту"),
          L("The default branch on the server", "Гілка за замовчуванням на сервері"),
        ],
        "a",
        L("A pointer to the current branch, which points to the current commit", "Вказівник на поточну гілку, яка вказує на поточний коміт"),
      ),
      q(
        "switch-c",
        L("Which commands create a branch and switch to it?", "Які команди створюють гілку й перемикаються на неї?"),
        [
          L("`git switch -c feature/x`", "`git switch -c feature/x`"),
          L("`git checkout -b feature/x`", "`git checkout -b feature/x`"),
          L("`git branch feature/x`", "`git branch feature/x`"),
          L("`git switch feature/x` when the branch doesn't exist anywhere", "`git switch feature/x`, коли такої гілки ніде немає"),
        ],
        ["a", "b"],
      ),
      q(
        "detached",
        L("You committed in detached HEAD and switched to `main`. How do you get those commits back?", "Ви закомітили у від'єднаному HEAD і перейшли на `main`. Як повернути ті коміти?"),
        [
          L("Find them in `git reflog`", "Знайти їх у `git reflog`"),
          L("They are gone for good", "Вони зникли назавжди"),
          L("`git pull`", "`git pull`"),
          L("`git stash pop`", "`git stash pop`"),
        ],
        "a",
        L("Find the commit in `git reflog` and create a branch on it", "Знайти коміт у `git reflog` і створити на ньому гілку"),
      ),
      q(
        "delete-d",
        L("`git branch -d experiment` fails with \"not fully merged\". What does it mean?", "`git branch -d experiment` падає з «not fully merged». Що це означає?"),
        [
          L("Only it holds some commits", "Деякі коміти є лише в ній"),
          L("The branch is checked out", "Гілку зараз вибрано"),
          L("The branch was never pushed", "Гілку ніколи не пушили"),
          L("The branch name is invalid", "Назва гілки некоректна"),
        ],
        "a",
        L("The branch has commits no other branch contains; -D would delete them for good", "У гілці є коміти, яких немає в інших гілках; -D видалить їх назавжди"),
      ),
    ]),
  ],
};

export const mergingModule: ModuleDef = {
  slug: "merging",
  title: L("Merging", "Злиття"),
  slides: [
    lecture("merge-types", L("Fast-forward and three-way merges", "Fast-forward і тристороннє злиття")),
    gitPractice({
      slug: "merge-no-ff",
      title: L("Practice: Merge with a merge commit", "Практика «Злиття з комітом злиття»"),
      setup: `git init
echo "# App" > README.md
git add . && git commit -m "Initial commit"
git switch -c feature/profile
echo "name" > profile.txt
git add . && git commit -m "Add profile page"
echo "avatar" >> profile.txt
git commit -am "Add avatar to profile"
git switch main
`,
      solution: `git merge --no-ff feature/profile
git branch -d feature/profile
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #4\ncommits:\n  #4 \"Merge branch 'feature/profile'\"  <- #1, #3  [+profile.txt]\n  #3 \"Add avatar to profile\"  <- #2  [~profile.txt]\n  #2 \"Add profile page\"  <- #1  [+profile.txt]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# App\\n\"\n  profile.txt = \"name\\navatar\\n\"",
    }),
    lecture("merge-conflicts", L("Merge conflicts and how to resolve them", "Конфлікти злиття та як їх розв'язувати")),
    gitPractice({
      slug: "resolve-conflict",
      title: L("Practice: Resolve a merge conflict", "Практика «Розв'яжіть конфлікт злиття»"),
      setup: `git init
printf "apple 10\\nbread 25\\nmilk 30\\n" > prices.txt
git add . && git commit -m "Add price list"
git switch -c feature/discount
sed -i 's/bread 25/bread 20/' prices.txt
echo "cheese 50" >> prices.txt
git commit -am "Discount on bread, add cheese"
git switch main
sed -i 's/bread 25/bread 27/' prices.txt
git commit -am "Bread got more expensive"
`,
      solution: `git merge feature/discount   # expect-error: the conflict
cat prices.txt
printf "apple 10\\nbread 22\\nmilk 30\\ncheese 50\\n" > prices.txt
git add prices.txt
git commit --no-edit
git branch -d feature/discount
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #4\ncommits:\n  #4 \"Merge branch 'feature/discount'\"  <- #2, #3  [~prices.txt]\n  #3 \"Discount on bread, add cheese\"  <- #1  [~prices.txt]\n  #2 \"Bread got more expensive\"  <- #1  [~prices.txt]\n  #1 \"Add price list\"  [+prices.txt]\nworking tree: clean\nfiles at HEAD:\n  prices.txt = \"apple 10\\nbread 22\\nmilk 30\\ncheese 50\\n\"",
    }),
    lecture("squash-merge", L("Squash merges and merge strategies", "Squash-злиття та стратегії злиття")),
    gitPractice({
      slug: "squash-feature",
      title: L("Practice: Squash a messy branch", "Практика «Стисніть безладну гілку»"),
      setup: `git init
echo "# Site" > README.md
git add . && git commit -m "Initial commit"
git switch -c feature/newsletter
echo "<form>" > signup.html
git add . && git commit -m "wip"
echo "<input type=email>" >> signup.html
git commit -am "wip 2"
echo "</form>" >> signup.html
git commit -am "fix typo"
git switch main
`,
      solution: `git merge --squash feature/newsletter
git commit -m "Add newsletter signup"
git branch -D feature/newsletter
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #2\ncommits:\n  #2 \"Add newsletter signup\"  <- #1  [+signup.html]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Site\\n\"\n  signup.html = \"<form>\\n<input type=email>\\n</form>\\n\"",
    }),
    quiz("merging-quiz", L("Merging check", "Перевірка: злиття"), [
      q(
        "ff",
        L("When can Git fast-forward a merge?", "Коли Git може виконати злиття fast-forward?"),
        [
          L("When the current branch has nothing new", "Коли поточна гілка не має нового"),
          L("When both branches changed different files", "Коли гілки змінили різні файли"),
          L("When there are no conflicts", "Коли немає конфліктів"),
          L("Always, unless --no-ff is given", "Завжди, якщо не задано --no-ff"),
        ],
        "a",
        L("When the current branch has no commits the other branch lacks: it is an ancestor of it", "Коли поточна гілка не має комітів, яких немає в іншій: вона є її предком"),
      ),
      q(
        "no-ff-why",
        L("Why do some teams merge feature branches with `--no-ff`?", "Чому деякі команди зливають гілки з `--no-ff`?"),
        [
          L("It groups a feature's commits", "Коміти функції лишаються групою"),
          L("It avoids conflicts", "Це запобігає конфліктам"),
          L("It makes history linear", "Це робить історію лінійною"),
          L("It is faster", "Так швидше"),
        ],
        "a",
        L("The merge commit keeps the feature's commits grouped and easy to revert as one unit", "Коміт злиття тримає коміти функціональності разом, і її легко скасувати як одне ціле"),
      ),
      q(
        "markers",
        L("In a conflicted file, what is between `<<<<<<< HEAD` and `=======`?", "Що знаходиться між `<<<<<<< HEAD` і `=======` у файлі з конфліктом?"),
        [
          L("Your version: the branch you are merging into", "Ваша версія: гілка, в яку ви зливаєте"),
          L("The version from the branch being merged in", "Версія з гілки, яку зливають"),
          L("The common ancestor's version", "Версія спільного предка"),
          L("Git's suggested resolution", "Розв'язання, запропоноване Git"),
        ],
        "a",
      ),
      q(
        "resolve-steps",
        L("After editing the conflicted file, what finishes the merge?", "Що завершує злиття після редагування файлу з конфліктом?"),
        [
          L("`git add <file>` and then `git commit`", "`git add <file>`, а потім `git commit`"),
          L("`git merge --abort`", "`git merge --abort`"),
          L("`git push`", "`git push`"),
          L("Nothing: Git notices the edit", "Нічого: Git сам помітить зміну"),
        ],
        "a",
        L("`git add <file>` and then `git commit` (or `git merge --continue`)", "`git add <file>`, а потім `git commit` (або `git merge --continue`)"),
      ),
      q(
        "squash-delete",
        L("After `git merge --squash feature` and a commit, why does `git branch -d feature` refuse?", "Чому після `git merge --squash feature` і коміту `git branch -d feature` відмовляє?"),
        [
          L("A squash commit has one parent", "Squash-коміт має одного батька"),
          L("Squash merges lock the branch", "Squash-злиття блокує гілку"),
          L("The branch must be pushed first", "Спочатку гілку треба запушити"),
          L("It doesn't: -d always works after a squash", "Не відмовляє: -d завжди працює після squash"),
        ],
        "a",
        L("A squash commit has one parent, so the feature commits are not part of main's history", "Squash-коміт має одного батька, тож коміти функціональності не входять в історію main"),
      ),
    ]),
  ],
};
