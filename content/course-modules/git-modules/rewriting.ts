import type { ModuleDef } from "../types";
import { gitPractice, L, lecture, q, quiz } from "./shared";

export const rewritingModule: ModuleDef = {
  slug: "rewriting-history",
  title: L("Rebase and rewriting history", "Rebase і переписування історії"),
  slides: [
    lecture("amend", L("Fixing the last commit with --amend", "Виправлення останнього коміту через --amend")),
    gitPractice({
      slug: "amend-commit",
      title: L("Practice: Fix the last commit", "Практика «Виправте останній коміт»"),
      setup: `git init
echo "# Site" > README.md
git add . && git commit -m "Initial commit"
echo "<h1>Contact</h1>" > contact.html
echo "h1 { color: navy; }" > contact.css
git add contact.html
git commit -m "Add contact pgae"
`,
      solution: `git add contact.css
git commit --amend -m "Add contact page"
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #2\ncommits:\n  #2 \"Add contact page\"  <- #1  [+contact.css +contact.html]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Site\\n\"\n  contact.css = \"h1 { color: navy; }\\n\"\n  contact.html = \"<h1>Contact</h1>\\n\"",
    }),
    lecture("rebase", L("Rebase: replaying commits on a new base", "Rebase: перенесення комітів на нову основу")),
    gitPractice({
      slug: "rebase-feature",
      title: L("Practice: Rebase for a linear history", "Практика «Rebase для лінійної історії»"),
      setup: `git init
echo "# Shop" > README.md
git add . && git commit -m "Initial commit"
git switch -c feature/cart
echo "cart" > cart.js
git add . && git commit -m "Add cart"
echo "total" >> cart.js
git commit -am "Show cart total"
git switch main
echo "MIT" > LICENSE
git add . && git commit -m "Add license"
`,
      solution: `git switch feature/cart
git rebase main
git switch main
git merge feature/cart
git branch -d feature/cart
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #4\ncommits:\n  #4 \"Show cart total\"  <- #3  [~cart.js]\n  #3 \"Add cart\"  <- #2  [+cart.js]\n  #2 \"Add license\"  <- #1  [+LICENSE]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  LICENSE = \"MIT\\n\"\n  README.md = \"# Shop\\n\"\n  cart.js = \"cart\\ntotal\\n\"",
    }),
    lecture("interactive-rebase", L("Interactive rebase: squash, fixup, reword, drop", "Інтерактивний rebase: squash, fixup, reword, drop")),
    gitPractice({
      slug: "fixup-autosquash",
      title: L("Practice: Fix an older commit with --fixup", "Практика «Виправте старіший коміт через --fixup»"),
      setup: `git init
echo "# App" > README.md
git add . && git commit -m "Initial commit"
git switch -c feature/auth
echo "<form>Logn</form>" > login.html
git add . && git commit -m "Add login form"
echo "<form>Reset</form>" > reset.html
git add . && git commit -m "Add password reset"
`,
      solution: `sed -i 's/Logn/Login/' login.html
git commit -a --fixup HEAD~1
git rebase -i --autosquash main
`,
      expectedOutput: "HEAD: feature/auth\nbranches:\n  feature/auth -> #3\n  main -> #1\ncommits:\n  #3 \"Add password reset\"  <- #2  [+reset.html]\n  #2 \"Add login form\"  <- #1  [+login.html]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# App\\n\"\n  login.html = \"<form>Login</form>\\n\"\n  reset.html = \"<form>Reset</form>\\n\"",
    }),
    lecture("cherry-pick", L("Cherry-pick: copying commits between branches", "Cherry-pick: копіювання комітів між гілками")),
    gitPractice({
      slug: "cherry-pick-fix",
      title: L("Practice: Backport a fix", "Практика «Перенесіть виправлення в реліз»"),
      setup: `git init
echo "total = round(sum)" > totals.py
git add . && git commit -m "Add totals"
git branch release/1.0
echo "feature: coupons" > coupons.py
git add . && git commit -m "Add coupons"
sed -i 's/round(sum)/round(sum, 2)/' totals.py
git commit -am "Fix rounding in totals"
echo "feature: wishlist" > wishlist.py
git add . && git commit -m "Add wishlist"
`,
      solution: `git switch release/1.0
git log --oneline main
git cherry-pick main~1
`,
      expectedOutput: "HEAD: release/1.0\nbranches:\n  main -> #5\n  release/1.0 -> #3\ncommits:\n  #5 \"Add wishlist\"  <- #4  [+wishlist.py]\n  #4 \"Fix rounding in totals\"  <- #2  [~totals.py]\n  #3 \"Fix rounding in totals\"  <- #1  [~totals.py]\n  #2 \"Add coupons\"  <- #1  [+coupons.py]\n  #1 \"Add totals\"  [+totals.py]\nworking tree: clean\nfiles at HEAD:\n  totals.py = \"total = round(sum, 2)\\n\"",
    }),
    quiz("rewriting-quiz", L("Rewriting history check", "Перевірка: переписування історії"), [
      q(
        "golden-rule",
        L("What is the golden rule of rebasing?", "Яке золоте правило rebase?"),
        [
          L("Don't rebase commits others already have", "Не робіть rebase комітів, які є в інших"),
          L("Always rebase before every commit", "Завжди робіть rebase перед кожним комітом"),
          L("Never rebase onto main", "Ніколи не робіть rebase на main"),
          L("Only rebase merge commits", "Робіть rebase лише комітів злиття"),
        ],
        "a",
        L("Don't rebase commits that others already have (pushed, shared branches)", "Не робіть rebase комітів, які вже є в інших (запушені, спільні гілки)"),
      ),
      q(
        "rebase-ids",
        L("After `git rebase main`, what happens to the commits of your branch?", "Що стається з комітами вашої гілки після `git rebase main`?"),
        [
          L("They are replaced by new copies", "Їх замінюють нові копії"),
          L("They keep their ids but get a new parent", "Вони зберігають ідентифікатори, але отримують нового батька"),
          L("They are merged into main", "Їх зливають у main"),
          L("They are deleted", "Їх видаляють"),
        ],
        "a",
        L("They are replaced by new commits with the same changes and new ids", "Їх замінюють нові коміти з тими самими змінами та новими ідентифікаторами"),
      ),
      q(
        "fixup-vs-squash",
        L("In an interactive rebase, how does `fixup` differ from `squash`?", "Чим у інтерактивному rebase `fixup` відрізняється від `squash`?"),
        [
          L("fixup discards the fixed commit's message", "fixup відкидає повідомлення коміту-виправлення"),
          L("fixup deletes the commit's changes", "fixup видаляє зміни коміту"),
          L("squash only works on the first commit", "squash працює лише з першим комітом"),
          L("There is no difference", "Різниці немає"),
        ],
        "a",
        L("fixup discards the fixed commit's message; squash lets you combine both messages", "fixup відкидає повідомлення коміту-виправлення; squash дає поєднати обидва повідомлення"),
      ),
      q(
        "amend-pushed",
        L("You amended a commit that was already pushed. What will `git push` do?", "Ви змінили через amend коміт, який уже запушили. Що зробить `git push`?"),
        [
          L("Be rejected as non-fast-forward", "Буде відхилений як non-fast-forward"),
          L("Replace the commit on the remote", "Замінить коміт на сервері"),
          L("Create a merge commit", "Створить коміт злиття"),
          L("Push both versions", "Запушить обидві версії"),
        ],
        "a",
        L("Be rejected as non-fast-forward: the remote has the old commit", "Буде відхилений як non-fast-forward: на сервері старий коміт"),
      ),
      q(
        "cherry-pick-x",
        L("Why add `-x` to `git cherry-pick` when backporting?", "Навіщо додавати `-x` до `git cherry-pick` під час перенесення виправлень?"),
        [
          L("It records the original commit's id", "Записує id початкового коміту"),
          L("It skips conflicts", "Пропускає конфлікти"),
          L("It deletes the original commit", "Видаляє оригінальний коміт"),
          L("It picks every commit of the branch", "Переносить усі коміти гілки"),
        ],
        "a",
        L("It records \"(cherry picked from commit …)\" in the message, linking the copy to the original", "Додає в повідомлення «(cherry picked from commit …)», пов'язуючи копію з оригіналом"),
      ),
    ]),
  ],
};

export const undoingModule: ModuleDef = {
  slug: "undoing",
  title: L("Undoing things", "Скасування змін"),
  slides: [
    lecture("restore-and-reset", L("git restore and git reset", "git restore і git reset")),
    gitPractice({
      slug: "uncommit",
      title: L("Practice: Turn WIP commits into one", "Практика «Об'єднайте WIP-коміти в один»"),
      setup: `git init
echo "# Site" > README.md
git add . && git commit -m "Initial commit"
echo "<h1>Search</h1>" > search.html
git add . && git commit -m "WIP"
echo "<input>" >> search.html
git commit -am "WIP 2"
`,
      solution: `git reset --soft HEAD~2
git status
git commit -m "Add search page"
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #2\ncommits:\n  #2 \"Add search page\"  <- #1  [+search.html]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Site\\n\"\n  search.html = \"<h1>Search</h1>\\n<input>\\n\"",
    }),
    lecture("revert", L("git revert: undoing shared history safely", "git revert: безпечне скасування спільної історії")),
    gitPractice({
      slug: "revert-bad-commit",
      title: L("Practice: Revert a bad commit on a shared branch", "Практика «Скасуйте поганий коміт у спільній гілці»"),
      setup: `git init
echo "# Shop" > README.md
git add . && git commit -m "Initial commit"
echo "button: blue" > checkout.css
git add . && git commit -m "Style checkout button"
echo "button: invisible" > checkout.css
git commit -am "Change checkout button color"
echo "faq" > faq.html
git add . && git commit -m "Add FAQ page"
git remote add origin https://git.example.com/team/shop.git
git push -u origin main
`,
      solution: `git log --oneline
git revert --no-edit HEAD~1
git push
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #5 (tracks origin/main)\nremote origin:\n  main -> #5\n  origin/main -> #5\ncommits:\n  #5 \"Revert \\\"Change checkout button color\\\"\\n\\nThis reverts commit 394a00bf52ecac0a615787fef6ff29729ac377c6.\"  <- #4  [~checkout.css]\n  #4 \"Add FAQ page\"  <- #3  [+faq.html]\n  #3 \"Change checkout button color\"  <- #2  [~checkout.css]\n  #2 \"Style checkout button\"  <- #1  [+checkout.css]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Shop\\n\"\n  checkout.css = \"button: blue\\n\"\n  faq.html = \"faq\\n\"",
    }),
    lecture("reflog-recovery", L("The reflog: getting lost commits back", "Reflog: як повернути втрачені коміти")),
    gitPractice({
      slug: "recover-branch",
      title: L("Practice: Recover a deleted branch", "Практика «Відновіть видалену гілку»"),
      setup: `git init
echo "# Dashboard" > README.md
git add . && git commit -m "Initial commit"
git switch -c feature/report
echo "sales" > report.sql
git add . && git commit -m "Add sales report"
echo "by month" >> report.sql
git commit -am "Group report by month"
git switch main
git branch -D feature/report
`,
      solution: `git reflog
git branch feature/report HEAD@{1}
`,
      expectedOutput: "HEAD: main\nbranches:\n  feature/report -> #3\n  main -> #1\ncommits:\n  #3 \"Group report by month\"  <- #2  [~report.sql]\n  #2 \"Add sales report\"  <- #1  [+report.sql]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Dashboard\\n\"",
    }),
    quiz("undoing-quiz", L("Undoing check", "Перевірка: скасування змін"), [
      q(
        "reset-modes",
        L("Match the mode: which `git reset` keeps your changes staged?", "Який режим `git reset` залишає ваші зміни в індексі?"),
        [L("`--soft`", "`--soft`"), L("`--mixed`", "`--mixed`"), L("`--hard`", "`--hard`"), L("None of them", "Жоден")],
        "a",
      ),
      q(
        "hard-danger",
        L("What can `git reset --hard` destroy that no command can bring back?", "Що може знищити `git reset --hard` так, що жодна команда не поверне?"),
        [
          L("Uncommitted changes in tracked files", "Незакомічені зміни у відстежуваних файлах"),
          L("Commits on the current branch", "Коміти поточної гілки"),
          L("Tags", "Теги"),
          L("Other branches", "Інші гілки"),
        ],
        "a",
      ),
      q(
        "revert-vs-reset",
        L("A bad commit is already on the shared `main`. Which is the safe way to undo it?", "Поганий коміт уже в спільній `main`. Як безпечно його скасувати?"),
        [
          L("`git revert <commit>`: a new commit that undoes it", "`git revert <commit>`: новий коміт, що його скасовує"),
          L("`git reset --hard <commit>~1` and force push", "`git reset --hard <commit>~1` і force push"),
          L("Delete the branch and recreate it", "Видалити гілку й створити заново"),
          L("`git commit --amend`", "`git commit --amend`"),
        ],
        "a",
      ),
      q(
        "revert-merge",
        L("What does `-m 1` mean in `git revert -m 1 <merge>`?", "Що означає `-m 1` у `git revert -m 1 <merge>`?"),
        [
          L("Keep the first parent's side", "Залишити бік першого батька"),
          L("Revert only one file", "Скасувати лише один файл"),
          L("Revert the last commit only", "Скасувати лише останній коміт"),
          L("Use message number 1", "Використати повідомлення номер 1"),
        ],
        "a",
        L("Keep the first parent's side (the branch merged into) and undo what the merge brought in", "Залишити бік першого батька (гілку, в яку зливали) й скасувати те, що принесло злиття"),
      ),
      q(
        "reflog-scope",
        L("Which statements about the reflog are true?", "Які твердження про reflog правдиві?"),
        [
          L("It is local to your clone and is not pushed", "Він локальний для вашого клону й не пушиться"),
          L("It records where HEAD and branches pointed, including after reset and rebase", "Він записує, куди вказували HEAD і гілки, зокрема після reset і rebase"),
          L("Entries expire eventually (90 days by default)", "Записи з часом зникають (за замовчуванням через 90 днів)"),
          L("It can restore uncommitted changes", "Він може відновити незакомічені зміни"),
        ],
        ["a", "b", "c"],
      ),
    ]),
  ],
};
