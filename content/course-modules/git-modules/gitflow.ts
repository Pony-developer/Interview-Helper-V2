import type { ModuleDef } from "../types";
import { gitPractice, L, lecture, q, quiz } from "./shared";

export const gitflowModule: ModuleDef = {
  slug: "git-flow",
  title: L("Git Flow", "Git Flow"),
  slides: [
    lecture("gitflow-model", L("The Git Flow branching model", "Модель галуження Git Flow")),
    lecture("gitflow-features", L("Feature branches in Git Flow", "Гілки функціональності в Git Flow")),
    gitPractice({
      slug: "gitflow-by-hand",
      title: L("Practice: A Git Flow feature with plain Git", "Практика «Функціональність Git Flow звичайним Git»"),
      setup: `git init
echo "# Shop" > README.md
git add . && git commit -m "Initial commit"
git switch -c develop
`,
      solution: `git switch -c feature/cart develop
echo "cart" > cart.js
git add . && git commit -m "Add cart"
echo "checkout" >> cart.js
git commit -am "Add checkout button"
git switch develop
git merge --no-ff feature/cart
git branch -d feature/cart
`,
      expectedOutput: "HEAD: develop\nbranches:\n  develop -> #4\n  main -> #1\ncommits:\n  #4 \"Merge branch 'feature/cart' into develop\"  <- #1, #3  [+cart.js]\n  #3 \"Add checkout button\"  <- #2  [~cart.js]\n  #2 \"Add cart\"  <- #1  [+cart.js]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Shop\\n\"\n  cart.js = \"cart\\ncheckout\\n\"",
    }),
    lecture("gitflow-tool", L("The git flow command-line tool", "Інструмент командного рядка git flow")),
    gitPractice({
      slug: "gitflow-feature",
      title: L("Practice: Initialise Git Flow and finish a feature", "Практика «Ініціалізуйте Git Flow і завершіть функціональність»"),
      setup: `git init
echo "# Shop" > README.md
git add . && git commit -m "Initial commit"
`,
      solution: `git flow init -d
git flow feature start newsletter
echo "<form>newsletter</form>" > newsletter.html
git add . && git commit -m "Add newsletter form"
git flow feature finish newsletter
`,
      expectedOutput: "HEAD: develop\nbranches:\n  develop -> #2\n  main -> #1\ncommits:\n  #2 \"Add newsletter form\"  <- #1  [+newsletter.html]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Shop\\n\"\n  newsletter.html = \"<form>newsletter</form>\\n\"",
    }),
    lecture("gitflow-releases", L("Release branches, versions and tags", "Гілки релізів, версії й теги")),
    gitPractice({
      slug: "gitflow-release",
      title: L("Practice: Ship release 1.2.0", "Практика «Випустіть реліз 1.2.0»"),
      setup: `teammate commit main "Initial commit" README.md="# Shop" VERSION="1.1.0" --remote https://git.example.com/team/shop.git
git clone https://git.example.com/team/shop.git
git flow init -d
echo "coupons" > coupons.js
git add . && git commit -m "Add coupons"
git push -u origin develop
`,
      solution: `git flow release start 1.2.0
echo "1.2.0" > VERSION
git commit -am "Bump version to 1.2.0"
git flow release finish -m "Release 1.2.0" 1.2.0
git push origin main develop --tags
`,
      expectedOutput: "HEAD: develop\nbranches:\n  develop -> #5 (tracks origin/develop)\n  main -> #4 (tracks origin/main)\ntags:\n  1.2.0 -> #4 (annotated: \"Release 1.2.0\")\nremote origin:\n  develop -> #5\n  main -> #4\n  tags: 1.2.0\n  origin/develop -> #5\n  origin/main -> #4\ncommits:\n  #5 \"Merge tag '1.2.0' into develop\"  <- #2, #4  [~VERSION]\n  #4 \"Merge branch 'release/1.2.0'\"  <- #1, #3  [~VERSION +coupons.js]\n  #3 \"Bump version to 1.2.0\"  <- #2  [~VERSION]\n  #2 \"Add coupons\"  <- #1  [+coupons.js]\n  #1 \"Initial commit\"  [+README.md +VERSION]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Shop\\n\"\n  VERSION = \"1.2.0\\n\"\n  coupons.js = \"coupons\\n\"",
    }),
    lecture("gitflow-hotfixes", L("Hotfixes: fixing production fast", "Hotfix: швидке виправлення продакшену")),
    gitPractice({
      slug: "gitflow-hotfix",
      title: L("Practice: Hotfix 1.0.1", "Практика «Hotfix 1.0.1»"),
      setup: `git init
echo "price = p" > price.js
echo "1.0.0" > VERSION
git add . && git commit -m "Initial commit"
git flow init -d
git switch main
git tag -a 1.0.0 -m "Release 1.0.0"
git switch develop
echo "wishlist" > wishlist.js
git add . && git commit -m "Add wishlist"
`,
      solution: `git flow hotfix start 1.0.1
echo "price = max(0, p)" > price.js
echo "1.0.1" > VERSION
git commit -am "Fix negative prices"
git flow hotfix finish -m "Hotfix 1.0.1" 1.0.1
`,
      expectedOutput: "HEAD: develop\nbranches:\n  develop -> #5\n  main -> #4\ntags:\n  1.0.0 -> #1 (annotated: \"Release 1.0.0\")\n  1.0.1 -> #4 (annotated: \"Hotfix 1.0.1\")\ncommits:\n  #5 \"Merge tag '1.0.1' into develop\"  <- #2, #4  [~VERSION ~price.js]\n  #4 \"Merge branch 'hotfix/1.0.1'\"  <- #1, #3  [~VERSION ~price.js]\n  #3 \"Fix negative prices\"  <- #1  [~VERSION ~price.js]\n  #2 \"Add wishlist\"  <- #1  [+wishlist.js]\n  #1 \"Initial commit\"  [+VERSION +price.js]\nworking tree: clean\nfiles at HEAD:\n  VERSION = \"1.0.1\\n\"\n  price.js = \"price = max(0, p)\\n\"\n  wishlist.js = \"wishlist\\n\"",
    }),
    lecture("gitflow-in-practice", L("Git Flow in practice: pitfalls and alternatives", "Git Flow на практиці: пастки й альтернативи")),
    quiz("gitflow-quiz", L("Git Flow check", "Перевірка: Git Flow"), [
      q(
        "branches",
        L("Which branches live forever in Git Flow?", "Які гілки живуть постійно в Git Flow?"),
        [
          L("main (production releases)", "main (продакшн-релізи)"),
          L("develop (integration of the next release)", "develop (інтеграція наступного релізу)"),
          L("release/*", "release/*"),
          L("feature/*", "feature/*"),
        ],
        ["a", "b"],
      ),
      q(
        "feature-from",
        L("Where does a feature branch start and where is it merged?", "Звідки починається гілка функціональності й куди її зливають?"),
        [
          L("From develop, back into develop", "Від develop, назад у develop"),
          L("From main, back into main", "Від main, назад у main"),
          L("From develop, into main", "Від develop, у main"),
          L("From a release branch, into develop", "Від гілки релізу, у develop"),
        ],
        "a",
      ),
      q(
        "release-finish",
        L("What does finishing a release branch do?", "Що відбувається під час завершення гілки релізу?"),
        [
          L("Merges it into main", "Зливає її в main"),
          L("Tags the release on main", "Ставить тег релізу на main"),
          L("Merges the release (or its tag) back into develop", "Зливає реліз (або його тег) назад у develop"),
          L("Rebases develop onto main", "Робить rebase develop на main"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "hotfix-from",
        L("A critical bug is found in production (1.4.0) while develop already has unreleased work. Where do you branch the fix from?", "У продакшені (1.4.0) знайшли критичний баг, а develop уже має невипущену роботу. Від чого відгалужуєте виправлення?"),
        [
          L("From main (hotfix/1.4.1)", "Від main (hotfix/1.4.1)"),
          L("From develop", "Від develop"),
          L("From the last feature branch", "Від останньої гілки функціональності"),
          L("Commit straight to main", "Закомітити прямо в main"),
        ],
        "a",
        L("From main (hotfix/1.4.1), so unreleased work doesn't ship", "Від main (hotfix/1.4.1), щоб невипущена робота не потрапила в реліз"),
      ),
      q(
        "hotfix-release-open",
        L("A release branch is open when a hotfix is finished. Where does git-flow merge the hotfix besides main?", "Під час завершення hotfix відкрита гілка релізу. Куди, крім main, git-flow зливає hotfix?"),
        [
          L("Into the open release branch", "У відкриту гілку релізу"),
          L("Into develop only", "Лише в develop"),
          L("Into every feature branch", "У кожну гілку функціональності"),
          L("Nowhere else", "Більше нікуди"),
        ],
        "a",
        L("Into the open release branch (it reaches develop when the release finishes)", "У відкриту гілку релізу (у develop воно потрапить, коли реліз завершиться)"),
      ),
      q(
        "when-not",
        L("When is Git Flow usually a poor fit?", "Коли Git Flow зазвичай погано підходить?"),
        [
          L("Web services deployed many times a day with continuous delivery", "Вебсервіси, які розгортаються багато разів на день через continuous delivery"),
          L("Products with scheduled, versioned releases and support for old versions", "Продукти із запланованими версійними релізами та підтримкою старих версій"),
          L("Packaged releases like Dynamics 365 managed solutions", "Пакетні релізи, як-от керовані рішення Dynamics 365"),
          L("Mobile apps that go through store review", "Мобільні застосунки, що проходять перевірку в магазині"),
        ],
        "a",
      ),
    ]),
  ],
};

export const dynamicsGitModule: ModuleDef = {
  slug: "git-for-dynamics",
  title: L("Git for Dynamics 365 projects", "Git у проєктах Dynamics 365"),
  slides: [
    lecture("solutions-in-git", L("Keeping Dynamics 365 solutions in Git", "Рішення Dynamics 365 у Git")),
    lecture("dynamics-branching", L("Branches, environments and solution versions", "Гілки, середовища та версії рішень")),
    gitPractice({
      slug: "dynamics-release",
      title: L("Practice: Release a Dynamics 365 solution", "Практика «Випустіть рішення Dynamics 365»"),
      setup: `git init
printf "bin/\\nobj/\\n*.zip\\n" > .gitignore
printf "<ImportExportXml>\\n  <SolutionManifest>\\n    <UniqueName>Contoso</UniqueName>\\n    <Version>1.3.0.0</Version>\\n  </SolutionManifest>\\n</ImportExportXml>\\n" > src/Solutions/Contoso/Other/Solution.xml
echo "public class AccountPlugin : IPlugin { }" > src/Plugins/AccountPlugin.cs
git add . && git commit -m "Contoso solution 1.3.0.0"
git flow init -d
git config gitflow.prefix.versiontag v
git flow feature start credit-limit
echo "public class CreditLimitPlugin : IPlugin { }" > src/Plugins/CreditLimitPlugin.cs
git add . && git commit -m "Add credit limit plug-in"
git flow feature finish credit-limit
echo "build output" > src/Plugins/bin/Contoso.Plugins.dll
echo "zip" > Contoso_1_3_0_0.zip
`,
      solution: `git status
git flow release start 1.4.0
sed -i 's/1.3.0.0/1.4.0.0/' src/Solutions/Contoso/Other/Solution.xml
git commit -am "Bump solution version to 1.4.0.0"
git flow release finish -m "Contoso solution 1.4.0.0" 1.4.0
`,
      expectedOutput: "HEAD: develop\nbranches:\n  develop -> #5\n  main -> #4\ntags:\n  v1.4.0 -> #4 (annotated: \"Contoso solution 1.4.0.0\")\ncommits:\n  #5 \"Merge tag 'v1.4.0' into develop\"  <- #2, #4  [~src/Solutions/Contoso/Other/Solution.xml]\n  #4 \"Merge branch 'release/1.4.0'\"  <- #1, #3  [+src/Plugins/CreditLimitPlugin.cs ~src/Solutions/Contoso/Other/Solution.xml]\n  #3 \"Bump solution version to 1.4.0.0\"  <- #2  [~src/Solutions/Contoso/Other/Solution.xml]\n  #2 \"Add credit limit plug-in\"  <- #1  [+src/Plugins/CreditLimitPlugin.cs]\n  #1 \"Contoso solution 1.3.0.0\"  [+.gitignore +src/Plugins/AccountPlugin.cs +src/Solutions/Contoso/Other/Solution.xml]\nworking tree: clean\nfiles at HEAD:\n  .gitignore = \"bin/\\nobj/\\n*.zip\\n\"\n  src/Plugins/AccountPlugin.cs = \"public class AccountPlugin : IPlugin { }\\n\"\n  src/Plugins/CreditLimitPlugin.cs = \"public class CreditLimitPlugin : IPlugin { }\\n\"\n  src/Solutions/Contoso/Other/Solution.xml = \"<ImportExportXml>\\n  <SolutionManifest>\\n    <UniqueName>Contoso</UniqueName>\\n    <Version>1.4.0.0</Version>\\n  </SolutionManifest>\\n</ImportExportXml>\\n\"\nignored: Contoso_1_3_0_0.zip, src/Plugins/bin/Contoso.Plugins.dll",
    }),
    quiz("dynamics-git-quiz", L("Git for Dynamics 365 check", "Перевірка: Git у Dynamics 365"), [
      q(
        "unpack",
        L("Why unpack a solution (pac solution unpack / SolutionPackager) before committing it?", "Навіщо розпаковувати рішення (pac solution unpack / SolutionPackager) перед комітом?"),
        [
          L("Git can diff the separate files", "Git порівнює окремі файли"),
          L("Zip files are not allowed in Git", "Zip-файли заборонені в Git"),
          L("Unpacked solutions import faster", "Розпаковані рішення імпортуються швидше"),
          L("It encrypts the solution", "Це шифрує рішення"),
        ],
        "a",
        L("Git can diff and merge the individual XML and code files, which it can't do inside a .zip", "Git може порівнювати й зливати окремі XML-файли та код, чого не вміє всередині .zip"),
      ),
      q(
        "not-commit",
        L("What should NOT be committed to a Dynamics 365 repository?", "Що НЕ слід комітити в репозиторій Dynamics 365?"),
        [
          L("Connection strings, client secrets and passwords", "Рядки підключення, client secret і паролі"),
          L("bin/ and obj/ build output", "Результати збірки bin/ і obj/"),
          L("Exported solution .zip files (build them in the pipeline)", "Експортовані .zip рішень (збирайте їх у pipeline)"),
          L("Plug-in source code", "Вихідний код плагінів"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "source-of-truth",
        L("In a healthy Dynamics 365 ALM setup, what is the source of truth?", "Що є джерелом істини в здоровому ALM-процесі Dynamics 365?"),
        [
          L("The Git repository", "Git-репозиторій"),
          L("The production environment", "Продакшн-середовище"),
          L("Each developer's own sandbox", "Пісочниця кожного розробника"),
          L("The latest exported .zip on a shared drive", "Останній експортований .zip на спільному диску"),
        ],
        "a",
        L("The Git repository; environments are built from it by pipelines", "Git-репозиторій; середовища будуються з нього через pipeline"),
      ),
      q(
        "version-tag",
        L("How do solution versions and Git tags relate in a good setup?", "Як у доброму процесі пов'язані версії рішень і Git-теги?"),
        [
          L("The tag matches the solution version", "Тег збігається з версією рішення"),
          L("They are unrelated", "Вони ніяк не пов'язані"),
          L("Tags replace solution versions", "Теги замінюють версії рішень"),
          L("Each commit gets a new solution version", "Кожен коміт отримує нову версію рішення"),
        ],
        "a",
        L("The release tag (e.g. v1.4.0) matches the version in Solution.xml of the build that was deployed", "Тег релізу (наприклад v1.4.0) відповідає версії в Solution.xml збірки, яку розгорнули"),
      ),
    ]),
  ],
};

export const interviewModule: ModuleDef = {
  slug: "interview",
  title: L("Interview questions and final challenge", "Питання співбесіди та фінальне випробування"),
  slides: [
    lecture("interview-questions", L("Git interview questions with answers", "Питання про Git на співбесіді з відповідями")),
    lecture("advanced-tools", L("Beyond the basics: bisect, blame, hooks, submodules, worktrees", "Поза основами: bisect, blame, hooks, submodules, worktrees")),
    gitPractice({
      slug: "final-challenge",
      title: L("Final challenge: a release day", "Фінальне випробування «День релізу»"),
      setup: `teammate commit main "Initial commit" README.md="# Bookshop" VERSION="2.0.0" --remote https://git.example.com/team/bookshop.git
teammate commit develop "Add search" search.js="search()" --from main
git clone https://git.example.com/team/bookshop.git
git switch develop
git flow init -d
git flow feature start reviews
echo "reviews()" > reviews.js
git add . && git commit -m "Add book reviews"
echo "stars()" >> reviews.js
git commit -am "Show review stars"
teammate commit develop "Add sorting" sort.js="sort()"
`,
      solution: `git switch develop
git pull
git switch feature/reviews
git rebase develop
git flow feature finish reviews
git flow release start 2.1.0
echo "2.1.0" > VERSION
git commit -am "Bump version to 2.1.0"
git flow release finish -m "Release 2.1.0" 2.1.0
git push origin main develop --tags
`,
      expectedOutput: "HEAD: develop\nbranches:\n  develop -> #9 (tracks origin/develop)\n  main -> #8 (tracks origin/main)\ntags:\n  2.1.0 -> #8 (annotated: \"Release 2.1.0\")\nremote origin:\n  develop -> #9\n  main -> #8\n  tags: 2.1.0\n  origin/develop -> #9\n  origin/main -> #8\ncommits:\n  #9 \"Merge tag '2.1.0' into develop\"  <- #6, #8  [~VERSION]\n  #8 \"Merge branch 'release/2.1.0'\"  <- #1, #7  [~VERSION +reviews.js +search.js +sort.js]\n  #7 \"Bump version to 2.1.0\"  <- #6  [~VERSION]\n  #6 \"Merge branch 'feature/reviews' into develop\"  <- #3, #5  [+reviews.js]\n  #5 \"Show review stars\"  <- #4  [~reviews.js]\n  #4 \"Add book reviews\"  <- #3  [+reviews.js]\n  #3 \"Add sorting\"  <- #2  [+sort.js]\n  #2 \"Add search\"  <- #1  [+search.js]\n  #1 \"Initial commit\"  [+README.md +VERSION]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Bookshop\\n\"\n  VERSION = \"2.1.0\\n\"\n  reviews.js = \"reviews()\\nstars()\\n\"\n  search.js = \"search()\\n\"\n  sort.js = \"sort()\\n\"",
      maxScore: 10,
    }),
    quiz("final-quiz", L("Final quiz", "Фінальний квіз"), [
      q(
        "merge-vs-rebase",
        L("Which statements about merge and rebase are true?", "Які твердження про merge і rebase правдиві?"),
        [
          L("Merge preserves history as it happened and adds a merge commit when branches diverged", "Merge зберігає історію такою, якою вона була, і додає коміт злиття, коли гілки розійшлися"),
          L("Rebase rewrites your commits on top of another base, giving a linear history", "Rebase переписує ваші коміти поверх іншої основи, даючи лінійну історію"),
          L("Rebase is safe on any shared branch", "Rebase безпечний для будь-якої спільної гілки"),
          L("Merge changes the ids of existing commits", "Merge змінює ідентифікатори наявних комітів"),
        ],
        ["a", "b"],
      ),
      q(
        "reset-revert",
        L("Your last commit is only local and wrong. The quickest clean fix?", "Ваш останній коміт лише локальний і хибний. Найшвидше чисте виправлення?"),
        [
          L("`git reset HEAD~1`", "`git reset HEAD~1`"),
          L("`git revert HEAD` and force push", "`git revert HEAD` і force push"),
          L("Delete the .git folder", "Видалити теку .git"),
          L("`git stash`", "`git stash`"),
        ],
        "a",
        L("`git reset HEAD~1` (or `--soft` to keep it staged), fix, commit again", "`git reset HEAD~1` (або `--soft`, щоб лишити в індексі), виправити, закомітити знову"),
      ),
      q(
        "bisect",
        L("Which command finds the commit that introduced a bug by binary search?", "Яка команда знаходить коміт, що вніс баг, двійковим пошуком?"),
        [L("`git bisect`", "`git bisect`"), L("`git blame`", "`git blame`"), L("`git reflog`", "`git reflog`"), L("`git grep`", "`git grep`")],
        "a",
      ),
      q(
        "conflict-prevent",
        L("What reduces merge conflicts in a team?", "Що зменшує кількість конфліктів злиття в команді?"),
        [
          L("Small, short-lived branches merged often", "Малі короткоживучі гілки, які часто зливають"),
          L("Regularly bringing main/develop into your branch", "Регулярно підтягувати main/develop у свою гілку"),
          L("Agreed formatting (an auto-formatter) so whitespace doesn't clash", "Узгоджене форматування (автоформатер), щоб пробіли не конфліктували"),
          L("Working on one branch for months", "Працювати місяцями в одній гілці"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "secret",
        L("You committed and pushed an API key. What must you do first?", "Ви закомітили й запушили API-ключ. Що треба зробити насамперед?"),
        [
          L("Revoke/rotate the key", "Відкликати/замінити ключ"),
          L("Delete the file in a new commit and move on", "Видалити файл новим комітом і жити далі"),
          L("Amend the commit locally", "Змінити коміт локально через amend"),
          L("Add the file to .gitignore", "Додати файл у .gitignore"),
        ],
        "a",
        L("Revoke/rotate the key: it is compromised even if you rewrite history later", "Відкликати/замінити ключ: він скомпрометований, навіть якщо згодом переписати історію"),
      ),
    ]),
  ],
};
