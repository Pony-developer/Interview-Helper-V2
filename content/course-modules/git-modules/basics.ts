import type { ModuleDef } from "../types";
import { gitPractice, L, lecture, q, quiz } from "./shared";

export const gettingStartedModule: ModuleDef = {
  slug: "getting-started",
  title: L("Getting started", "Початок роботи"),
  slides: [
    lecture("what-is-git", L("What version control is and why Git", "Що таке контроль версій і чому Git")),
    lecture("install-configure", L("Installing and configuring Git", "Встановлення та налаштування Git")),
    lecture("three-areas", L("Working tree, staging area and repository", "Робоча тека, індекс і репозиторій")),
    lecture("simulator-tour", L("How the practices and the playground work", "Як працюють практики та пісочниця")),
    gitPractice({
      slug: "first-repo",
      title: L("Practice: Your first repository", "Практика «Ваш перший репозиторій»"),
      setup: "",
      solution: `git init
echo "# Recipes" > README.md
git add README.md
git commit -m "Initial commit"
echo "buy flour" > notes.txt
git add notes.txt
git commit -m "Add shopping notes"
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #2\ncommits:\n  #2 \"Add shopping notes\"  <- #1  [+notes.txt]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Recipes\\n\"\n  notes.txt = \"buy flour\\n\"",
    }),
    quiz("getting-started-quiz", L("Getting started check", "Перевірка: початок роботи"), [
      q(
        "snapshots",
        L("How does Git store the history of a project?", "Як Git зберігає історію проєкту?"),
        [
          L("As a series of snapshots of the whole project, one per commit", "Як послідовність знімків усього проєкту, по одному на коміт"),
          L("As a list of diffs against the very first version", "Як список різниць відносно найпершої версії"),
          L("As copies of only the files that changed, on a central server", "Як копії лише змінених файлів на центральному сервері"),
          L("In a database table per file", "У таблиці бази даних для кожного файлу"),
        ],
        "a",
      ),
      q(
        "distributed",
        L("What does it mean that Git is distributed?", "Що означає, що Git розподілений?"),
        [
          L("Every clone has the full history", "Кожен клон має повну історію"),
          L("Files are split across several servers", "Файли розподілені між кількома серверами"),
          L("Only the server can create commits", "Лише сервер може створювати коміти"),
          L("Branches live on different machines", "Гілки живуть на різних машинах"),
        ],
        "a",
        L("Every clone has the full history and can commit without a server", "Кожен клон має повну історію й може комітити без сервера"),
      ),
      q(
        "staging",
        L("You edited a file and ran `git add` on it. Where is the change now?", "Ви змінили файл і виконали для нього `git add`. Де тепер зміна?"),
        [
          L("In the staging area", "В індексі (staging area)"),
          L("In a new commit", "У новому коміті"),
          L("On the remote server", "На віддаленому сервері"),
          L("Only in the working tree, Git ignores it", "Лише в робочій теці, Git її ігнорує"),
        ],
        "a",
        L("In the staging area (index), ready for the next commit", "В індексі (staging area), готова до наступного коміту"),
      ),
      q(
        "identity",
        L("Which settings must you configure before your first commit on a new machine?", "Які налаштування треба задати перед першим комітом на новій машині?"),
        [
          L("`user.name`", "`user.name`"),
          L("`user.email`", "`user.email`"),
          L("`remote.origin.url`", "`remote.origin.url`"),
          L("`core.bare`", "`core.bare`"),
        ],
        ["a", "b"],
      ),
      q(
        "dot-git",
        L("What is the `.git` folder?", "Що таке тека `.git`?"),
        [
          L("The repository itself", "Сам репозиторій"),
          L("A backup Git makes before every commit", "Резервна копія, яку Git робить перед кожним комітом"),
          L("A cache you can safely delete", "Кеш, який можна безпечно видалити"),
          L("The folder for files you want to ignore", "Тека для файлів, які треба ігнорувати"),
        ],
        "a",
        L("The repository itself: objects, refs and configuration", "Сам репозиторій: об'єкти, посилання та конфігурація"),
      ),
    ]),
  ],
};

export const recordingChangesModule: ModuleDef = {
  slug: "recording-changes",
  title: L("Recording changes", "Фіксація змін"),
  slides: [
    lecture("add-commit", L("git add and git commit", "git add і git commit")),
    lecture("status-diff", L("Reading git status and git diff", "Як читати git status і git diff")),
    gitPractice({
      slug: "stage-selectively",
      title: L("Practice: One change per commit", "Практика «Одна зміна на коміт»"),
      setup: `git init
echo "console.log('shop');" > app.js
echo "button { color: black; }" > style.css
git add . && git commit -m "Initial commit"
echo "function validateEmail(s) { return s.includes('@'); }" >> app.js
echo "button { color: green; }" > style.css
`,
      solution: `git status
git add style.css
git commit -m "Make buttons green"
git add app.js
git commit -m "Validate the email field"
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #3\ncommits:\n  #3 \"Validate the email field\"  <- #2  [~app.js]\n  #2 \"Make buttons green\"  <- #1  [~style.css]\n  #1 \"Initial commit\"  [+app.js +style.css]\nworking tree: clean\nfiles at HEAD:\n  app.js = \"console.log('shop');\\nfunction validateEmail(s) { return s.includes('@'); }\\n\"\n  style.css = \"button { color: green; }\\n\"",
    }),
    lecture("gitignore", L("Ignoring files with .gitignore", "Ігнорування файлів через .gitignore")),
    gitPractice({
      slug: "ignore-files",
      title: L("Practice: Keep logs and build output out", "Практика «Без логів і збірок у репозиторії»"),
      setup: `git init
echo "# Shop" > README.md
echo "started" > app.log
git add . && git commit -m "Initial commit"
echo "minified" > build/app.min.js
echo "module.exports = {};" > node_modules/lib.js
echo "request 1" >> app.log
`,
      solution: `printf "*.log\\nbuild/\\nnode_modules/\\n" > .gitignore
git rm --cached app.log
git add .gitignore
git commit -m "Ignore logs and build output"
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #2\ncommits:\n  #2 \"Ignore logs and build output\"  <- #1  [+.gitignore -app.log]\n  #1 \"Initial commit\"  [+README.md +app.log]\nworking tree: clean\nfiles at HEAD:\n  .gitignore = \"*.log\\nbuild/\\nnode_modules/\\n\"\n  README.md = \"# Shop\\n\"\nignored: app.log, build/app.min.js, node_modules/lib.js",
    }),
    lecture("commit-messages", L("Good commits and commit messages", "Добрі коміти та повідомлення комітів")),
    quiz("recording-changes-quiz", L("Recording changes check", "Перевірка: фіксація змін"), [
      q(
        "commit-a",
        L("What does `git commit -a -m \"msg\"` do?", "Що робить `git commit -a -m \"msg\"`?"),
        [
          L("Stages changes to tracked files and commits them", "Додає в індекс зміни відстежуваних файлів і комітить їх"),
          L("Stages and commits every file in the folder, including new ones", "Додає й комітить усі файли теки, разом із новими"),
          L("Commits to all branches at once", "Комітить одразу в усі гілки"),
          L("Amends the previous commit", "Змінює попередній коміт"),
        ],
        "a",
        L("Stages changes to tracked files and commits them; new untracked files are left out", "Додає в індекс зміни відстежуваних файлів і комітить їх; нові невідстежувані файли не потрапляють"),
      ),
      q(
        "diff-staged",
        L("Which command shows the changes that will go into the next commit?", "Яка команда показує зміни, що потраплять у наступний коміт?"),
        [L("`git diff --staged`", "`git diff --staged`"), L("`git diff`", "`git diff`"), L("`git log -p`", "`git log -p`"), L("`git show`", "`git show`")],
        "a",
      ),
      q(
        "ignore-tracked",
        L("You added `*.log` to `.gitignore`, but `app.log` is still reported as modified. Why?", "Ви додали `*.log` до `.gitignore`, але `app.log` досі показується як змінений. Чому?"),
        [
          L("The file is already tracked", "Файл уже відстежується"),
          L("The pattern needs to be `**/*.log`", "Шаблон має бути `**/*.log`"),
          L(".gitignore only works after a push", ".gitignore працює лише після push"),
          L("You must restart Git", "Потрібно перезапустити Git"),
        ],
        "a",
        L("The file is already tracked; .gitignore only affects untracked files. Run `git rm --cached app.log`", "Файл уже відстежується; .gitignore діє лише на невідстежувані файли. Виконайте `git rm --cached app.log`"),
      ),
      q(
        "good-message",
        L("Which commit messages follow common good practice?", "Які повідомлення комітів відповідають поширеним добрим практикам?"),
        [
          L("`Fix rounding of order totals`", "`Fix rounding of order totals`"),
          L("`Add password reset email`", "`Add password reset email`"),
          L("`changes`", "`changes`"),
          L("`fixed stuff and also refactored things and updated deps`", "`fixed stuff and also refactored things and updated deps`"),
        ],
        ["a", "b"],
      ),
      q(
        "status-short",
        L("In `git status -s`, what does `?? notes.txt` mean?", "Що означає `?? notes.txt` у виводі `git status -s`?"),
        [
          L("The file is untracked", "Файл не відстежується"),
          L("The file has a conflict", "У файлі конфлікт"),
          L("The file is staged as new", "Файл доданий в індекс як новий"),
          L("The file was deleted", "Файл видалено"),
        ],
        "a",
      ),
    ]),
  ],
};

export const historyModule: ModuleDef = {
  slug: "history",
  title: L("Exploring history", "Дослідження історії"),
  slides: [
    lecture("log", L("git log: reading the history", "git log: як читати історію")),
    lecture("refs-and-show", L("HEAD, references, ~ and ^", "HEAD, посилання, ~ і ^")),
    lecture("object-model", L("Under the hood: blobs, trees and commits", "Під капотом: blob, tree і commit")),
    gitPractice({
      slug: "restore-old-version",
      title: L("Practice: Bring back an old version", "Практика «Повернути стару версію»"),
      setup: `git init
printf "apple 10\\nbread 25\\n" > prices.txt
git add . && git commit -m "Add prices"
sed -i 's/apple 10/apple 12/' prices.txt
git commit -am "Raise apple price"
sed -i 's/bread 25/bread 31/' prices.txt
git commit -am "Raise bread price"
`,
      solution: `git log --oneline -- prices.txt
git restore --source=HEAD~2 prices.txt
git commit -am "Restore original prices"
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #4\ncommits:\n  #4 \"Restore original prices\"  <- #3  [~prices.txt]\n  #3 \"Raise bread price\"  <- #2  [~prices.txt]\n  #2 \"Raise apple price\"  <- #1  [~prices.txt]\n  #1 \"Add prices\"  [+prices.txt]\nworking tree: clean\nfiles at HEAD:\n  prices.txt = \"apple 10\\nbread 25\\n\"",
    }),
    quiz("history-quiz", L("History check", "Перевірка: історія"), [
      q(
        "tilde-caret",
        L("`HEAD` is a merge commit. What is `HEAD^2`?", "`HEAD` є комітом злиття. Що таке `HEAD^2`?"),
        [
          L("The second parent of HEAD", "Другий батько HEAD"),
          L("The grandparent of HEAD", "Дід HEAD"),
          L("Two commits after HEAD", "Два коміти після HEAD"),
          L("The same as `HEAD~2`", "Те саме, що `HEAD~2`"),
        ],
        "a",
        L("The second parent of HEAD: the tip of the branch that was merged in", "Другий батько HEAD: верхівка гілки, яку злили"),
      ),
      q(
        "range",
        L("What does `git log main..feature` list?", "Що виводить `git log main..feature`?"),
        [
          L("Commits reachable from feature but not from main", "Коміти, досяжні з feature, але не з main"),
          L("Commits reachable from main but not from feature", "Коміти, досяжні з main, але не з feature"),
          L("All commits of both branches", "Усі коміти обох гілок"),
          L("Only the merge base", "Лише базовий коміт злиття"),
        ],
        "a",
      ),
      q(
        "commit-object",
        L("What does a commit object contain?", "Що містить об'єкт коміту?"),
        [
          L("A pointer to a tree (the snapshot)", "Посилання на дерево (знімок)"),
          L("The ids of its parent commits", "Ідентифікатори батьківських комітів"),
          L("Author, committer and message", "Автора, комітера й повідомлення"),
          L("The name of the branch it was made on", "Назву гілки, на якій його створено"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "show-path",
        L("How do you print `config.json` as it was two commits ago, without changing any file?", "Як вивести `config.json` у стані двох комітів тому, не змінюючи жодного файлу?"),
        [
          L("`git show HEAD~2:config.json`", "`git show HEAD~2:config.json`"),
          L("`git restore --source=HEAD~2 config.json`", "`git restore --source=HEAD~2 config.json`"),
          L("`git reset --hard HEAD~2`", "`git reset --hard HEAD~2`"),
          L("`git log -2 config.json`", "`git log -2 config.json`"),
        ],
        "a",
      ),
    ]),
  ],
};
