import type { ModuleDef } from "../types";
import { gitPractice, L, lecture, q, quiz } from "./shared";

const CLONE_DOCS = `teammate commit main "Initial commit" README.md="# Docs" --remote https://git.example.com/team/docs.git
git clone https://git.example.com/team/docs.git
`;

export const stashTagsModule: ModuleDef = {
  slug: "stash-and-tags",
  title: L("Stash, tags and cleaning up", "Stash, теги й прибирання"),
  slides: [
    lecture("stash", L("git stash: putting work aside", "git stash: як відкласти роботу")),
    gitPractice({
      slug: "stash-interrupt",
      title: L("Practice: An urgent fix in the middle of work", "Практика «Термінове виправлення посеред роботи»"),
      setup: `git init
echo "Wellcome to our cafe" > README.md
git add . && git commit -m "Initial commit"
git switch -c feature/menu
echo "<ul>coffee</ul>" > menu.html
git add . && git commit -m "Start the menu"
echo "<ul>coffee, tea</ul>" > menu.html
echo "ul { margin: 0; }" > menu.css
`,
      solution: `git stash -u
git switch main
sed -i 's/Wellcome/Welcome/' README.md
git commit -am "Fix welcome typo"
git switch feature/menu
git stash pop
`,
      expectedOutput: "HEAD: feature/menu\nbranches:\n  feature/menu -> #3\n  main -> #2\ncommits:\n  #3 \"Start the menu\"  <- #1  [+menu.html]\n  #2 \"Fix welcome typo\"  <- #1  [~README.md]\n  #1 \"Initial commit\"  [+README.md]\nworking tree:\n   M menu.html\n  ?? menu.css\nfiles at HEAD:\n  README.md = \"Wellcome to our cafe\\n\"\n  menu.html = \"<ul>coffee</ul>\\n\"",
    }),
    lecture("tags", L("Tags and versions", "Теги та версії")),
    gitPractice({
      slug: "tag-releases",
      title: L("Practice: Tag the releases", "Практика «Позначте релізи тегами»"),
      setup: `git init
echo "# Lib" > README.md
git add . && git commit -m "Initial commit"
echo "1.0.0" > VERSION
git add . && git commit -m "Prepare 1.0"
echo "1.1.0-beta" > VERSION
git commit -am "Start 1.1 beta"
git remote add origin https://git.example.com/team/lib.git
git push -u origin main
`,
      solution: `git tag -a v1.0.0 -m "First stable release" HEAD~1
git tag v1.1.0-beta
git push origin --tags
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #3 (tracks origin/main)\ntags:\n  v1.0.0 -> #2 (annotated: \"First stable release\")\n  v1.1.0-beta -> #3\nremote origin:\n  main -> #3\n  tags: v1.0.0, v1.1.0-beta\n  origin/main -> #3\ncommits:\n  #3 \"Start 1.1 beta\"  <- #2  [~VERSION]\n  #2 \"Prepare 1.0\"  <- #1  [+VERSION]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Lib\\n\"\n  VERSION = \"1.1.0-beta\\n\"",
    }),
    quiz("stash-tags-quiz", L("Stash and tags check", "Перевірка: stash і теги"), [
      q(
        "stash-untracked",
        L("You run plain `git stash`. What stays in the working tree?", "Ви виконали просто `git stash`. Що залишиться в робочій теці?"),
        [
          L("Untracked files", "Невідстежувані файли"),
          L("Modified tracked files", "Змінені відстежувані файли"),
          L("Staged changes", "Зміни в індексі"),
          L("Nothing at all", "Зовсім нічого"),
        ],
        "a",
        L("Untracked files (stash them too with `-u`)", "Невідстежувані файли (щоб сховати і їх, додайте `-u`)"),
      ),
      q(
        "pop-apply",
        L("How does `git stash pop` differ from `git stash apply`?", "Чим `git stash pop` відрізняється від `git stash apply`?"),
        [
          L("pop also drops the stash entry", "pop ще й видаляє запис stash"),
          L("apply only works on the branch where you stashed", "apply працює лише на тій гілці, де робили stash"),
          L("pop applies the oldest entry", "pop застосовує найстаріший запис"),
          L("There is no difference", "Різниці немає"),
        ],
        "a",
        L("pop also drops the entry from the stash list when it applies cleanly", "pop ще й видаляє запис зі списку stash, якщо застосування пройшло без конфліктів"),
      ),
      q(
        "annotated",
        L("What does an annotated tag have that a lightweight tag doesn't?", "Що має анотований тег, чого немає в легкого?"),
        [
          L("Its own object with date and message", "Власний об'єкт із датою й повідомленням"),
          L("A branch attached to it", "Прив'язану гілку"),
          L("The ability to move with new commits", "Здатність рухатися разом із новими комітами"),
          L("Nothing: they are identical", "Нічого: вони однакові"),
        ],
        "a",
        L("Its own object with a tagger, date and message (and it can be signed)", "Власний об'єкт з автором, датою й повідомленням (і його можна підписати)"),
      ),
      q(
        "push-tags",
        L("Does `git push` send your tags to the remote?", "Чи надсилає `git push` ваші теги на сервер?"),
        [
          L("No", "Ні"),
          L("Yes, always", "Так, завжди"),
          L("Only lightweight tags", "Лише легкі теги"),
          L("Only if the tag is on main", "Лише якщо тег на main"),
        ],
        "a",
        L("No: push them with `git push origin <tag>` or `git push --tags` (or `--follow-tags` for annotated ones)", "Ні: пушайте їх через `git push origin <tag>` або `git push --tags` (чи `--follow-tags` для анотованих)"),
      ),
      q(
        "semver",
        L("In semantic versioning, a release that only fixes bugs goes from 2.3.1 to…", "У семантичному версіонуванні реліз, що лише виправляє баги, переходить з 2.3.1 на…"),
        [L("2.3.2", "2.3.2"), L("2.4.0", "2.4.0"), L("3.0.0", "3.0.0"), L("2.3.1.1", "2.3.1.1")],
        "a",
      ),
    ]),
  ],
};

export const remotesModule: ModuleDef = {
  slug: "remotes",
  title: L("Working with remotes", "Робота з віддаленими репозиторіями"),
  slides: [
    lecture("remotes-basics", L("Remotes, clone and fetch", "Віддалені репозиторії, clone і fetch")),
    gitPractice({
      slug: "publish-branch",
      title: L("Practice: Publish a branch", "Практика «Опублікуйте гілку»"),
      setup: CLONE_DOCS,
      solution: `git switch -c feature/faq
echo "# FAQ" > faq.md
git add faq.md
git commit -m "Add FAQ"
git push -u origin feature/faq
`,
      expectedOutput: "HEAD: feature/faq\nbranches:\n  feature/faq -> #2 (tracks origin/feature/faq)\n  main -> #1 (tracks origin/main)\nremote origin:\n  feature/faq -> #2\n  main -> #1\n  origin/feature/faq -> #2\n  origin/main -> #1\ncommits:\n  #2 \"Add FAQ\"  <- #1  [+faq.md]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Docs\\n\"\n  faq.md = \"# FAQ\\n\"",
    }),
    lecture("push-pull", L("push and pull, upstreams and rejected pushes", "push і pull, upstream і відхилені push")),
    gitPractice({
      slug: "rejected-push",
      title: L("Practice: Your push was rejected", "Практика «Ваш push відхилено»"),
      setup: `${CLONE_DOCS}echo "Install with npm" > install.md
git add . && git commit -m "Document installation"
teammate commit main "Add changelog" CHANGELOG.md="## 1.0"
`,
      solution: `git push   # expect-error: the teammate pushed first
git pull --rebase
git push
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #3 (tracks origin/main)\nremote origin:\n  main -> #3\n  origin/main -> #3\ncommits:\n  #3 \"Document installation\"  <- #2  [+install.md]\n  #2 \"Add changelog\"  <- #1  [+CHANGELOG.md]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  CHANGELOG.md = \"## 1.0\\n\"\n  README.md = \"# Docs\\n\"\n  install.md = \"Install with npm\\n\"",
    }),
    lecture("force-push", L("Force pushing safely", "Безпечний force push")),
    gitPractice({
      slug: "prune-branches",
      title: L("Practice: Clean up after merged pull requests", "Практика «Приберіть після злитих pull request»"),
      setup: `${CLONE_DOCS}teammate commit feature/search "Add search page" search.md="# Search" --from main
teammate commit feature/api "Describe the API" api.md="# API" --from main
git fetch
git switch feature/search
git switch main
teammate commit main "Add search page (#12)" search.md="# Search"
teammate delete feature/search
`,
      solution: `git fetch --prune
git branch -vv
git branch -D feature/search
git pull
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #2 (tracks origin/main)\nremote origin:\n  feature/api -> #3\n  main -> #2\n  origin/feature/api -> #3\n  origin/main -> #2\ncommits:\n  #3 \"Describe the API\"  <- #1  [+api.md]\n  #2 \"Add search page (#12)\"  <- #1  [+search.md]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Docs\\n\"\n  search.md = \"# Search\\n\"",
    }),
    quiz("remotes-quiz", L("Remotes check", "Перевірка: віддалені репозиторії"), [
      q(
        "fetch-pull",
        L("What is the difference between `git fetch` and `git pull`?", "Чим `git fetch` відрізняється від `git pull`?"),
        [
          L("fetch only updates remote-tracking branches", "fetch лише оновлює віддалені гілки відстеження"),
          L("fetch downloads one branch, pull all branches", "fetch завантажує одну гілку, pull — усі"),
          L("pull works offline", "pull працює офлайн"),
          L("They are aliases", "Це синоніми"),
        ],
        "a",
        L("fetch only updates remote-tracking branches; pull fetches and then merges or rebases into your branch", "fetch лише оновлює віддалені гілки відстеження; pull робить fetch, а потім merge або rebase у вашу гілку"),
      ),
      q(
        "origin-main",
        L("What is `origin/main`?", "Що таке `origin/main`?"),
        [
          L("Your last fetched copy of `main`", "Остання отримана копія `main`"),
          L("The main branch on the server, updated live", "Гілка main на сервері, що оновлюється наживо"),
          L("A branch you can commit to", "Гілка, в яку можна комітити"),
          L("A tag created by clone", "Тег, створений під час clone"),
        ],
        "a",
        L("Your local, read-only record of where `main` was on `origin` at the last fetch", "Ваш локальний запис (лише для читання) того, де була `main` на `origin` під час останнього fetch"),
      ),
      q(
        "upstream",
        L("What does `-u` in `git push -u origin feature/x` do?", "Що робить `-u` у `git push -u origin feature/x`?"),
        [
          L("Sets the upstream", "Задає upstream"),
          L("Updates all branches", "Оновлює всі гілки"),
          L("Forces the push", "Робить push примусовим"),
          L("Pushes tags", "Пушить теги"),
        ],
        "a",
        L("Sets origin/feature/x as the branch's upstream, so later `git push`/`git pull` need no arguments", "Встановлює origin/feature/x як upstream гілки, тож далі `git push`/`git pull` не потребують аргументів"),
      ),
      q(
        "lease",
        L("Why prefer `--force-with-lease` over `--force`?", "Чому краще `--force-with-lease`, а не `--force`?"),
        [
          L("It won't erase unseen commits", "Не зітре небачених комітів"),
          L("It is faster", "Він швидший"),
          L("It also pushes tags", "Він також пушить теги"),
          L("It merges instead of overwriting", "Він зливає замість перезапису"),
        ],
        "a",
        L("It refuses if the remote branch moved since your last fetch, so you don't wipe out a teammate's commits", "Він відмовляє, якщо віддалена гілка змінилася після вашого fetch, тож ви не зітрете коміти колеги"),
      ),
      q(
        "divergent",
        L("`git pull` stops with \"Need to specify how to reconcile divergent branches\". What are your options?", "`git pull` зупиняється з «Need to specify how to reconcile divergent branches». Які у вас варіанти?"),
        [
          L("`git pull --rebase`", "`git pull --rebase`"),
          L("`git pull --no-rebase` (merge)", "`git pull --no-rebase` (merge)"),
          L("Set a default with `git config pull.rebase true` or `false`", "Задати типову поведінку через `git config pull.rebase true` чи `false`"),
          L("`git push --force` first", "Спершу `git push --force`"),
        ],
        ["a", "b", "c"],
      ),
    ]),
  ],
};

export const workflowsModule: ModuleDef = {
  slug: "team-workflows",
  title: L("Team workflows", "Командні процеси"),
  slides: [
    lecture("branching-strategies", L("Branching strategies compared", "Порівняння стратегій галуження")),
    lecture("pull-requests", L("Pull requests and code review", "Pull request і code review")),
    gitPractice({
      slug: "github-flow-cycle",
      title: L("Practice: A full GitHub flow cycle", "Практика «Повний цикл GitHub flow»"),
      setup: CLONE_DOCS,
      solution: `git switch -c feature/readme-badges
echo "![build](badge.svg)" >> README.md
git commit -am "Add build badge"
git push -u origin feature/readme-badges
git switch main
git merge --no-ff feature/readme-badges
git push
git push origin --delete feature/readme-badges
git branch -d feature/readme-badges
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #3 (tracks origin/main)\nremote origin:\n  main -> #3\n  origin/main -> #3\ncommits:\n  #3 \"Merge branch 'feature/readme-badges'\"  <- #1, #2  [~README.md]\n  #2 \"Add build badge\"  <- #1  [~README.md]\n  #1 \"Initial commit\"  [+README.md]\nworking tree: clean\nfiles at HEAD:\n  README.md = \"# Docs\\n![build](badge.svg)\\n\"",
    }),
    lecture("trunk-based", L("Trunk-based development and feature flags", "Trunk-based development і feature flags")),
    quiz("workflows-quiz", L("Team workflows check", "Перевірка: командні процеси"), [
      q(
        "github-flow",
        L("Which statement describes GitHub flow?", "Яке твердження описує GitHub flow?"),
        [
          L("main is always deployable", "main завжди готова до розгортання"),
          L("There are long-lived develop and release branches", "Є довгоживучі гілки develop і release"),
          L("Everyone commits to main without review", "Усі комітять у main без перевірки"),
          L("Each environment has its own branch", "Кожне середовище має власну гілку"),
        ],
        "a",
        L("main is always deployable; short-lived branches are merged through pull requests and deployed", "main завжди готова до розгортання; короткі гілки зливаються через pull request і розгортаються"),
      ),
      q(
        "trunk",
        L("What makes trunk-based development work without long-lived feature branches?", "Що дозволяє trunk-based development працювати без довгоживучих гілок функціональності?"),
        [
          L("Small, frequent merges to the trunk", "Малі й часті злиття в trunk"),
          L("Feature flags that hide unfinished work", "Feature flags, що ховають незавершену роботу"),
          L("A strong automated test suite in CI", "Надійний набір автоматичних тестів у CI"),
          L("Merging only once per release", "Злиття лише раз на реліз"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "pr-strategies",
        L("A pull request is merged with \"Squash and merge\". What lands on main?", "Pull request злили через «Squash and merge». Що потрапляє в main?"),
        [
          L("One new commit with all the PR's changes", "Один новий коміт з усіма змінами PR"),
          L("All PR commits plus a merge commit", "Усі коміти PR плюс коміт злиття"),
          L("All PR commits rebased, no merge commit", "Усі коміти PR після rebase, без коміту злиття"),
          L("Nothing until a release", "Нічого до релізу"),
        ],
        "a",
      ),
      q(
        "protection",
        L("What do branch protection rules typically enforce on main?", "Що зазвичай вимагають правила захисту гілки main?"),
        [
          L("Changes come through pull requests with approvals", "Зміни надходять через pull request із погодженнями"),
          L("Status checks (CI) must pass before merging", "Перевірки (CI) мають пройти до злиття"),
          L("No force pushes or deletion", "Жодних force push чи видалення"),
          L("Commits must be made on Fridays", "Коміти можна робити лише в п'ятницю"),
        ],
        ["a", "b", "c"],
      ),
    ]),
  ],
};
