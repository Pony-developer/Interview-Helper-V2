Інструменти, якими ви не користуватиметеся щодня, але радітимете, що знаєте їх, коли знадобляться (і про які питають на senior-співбесідах).

## git bisect: знайти коміт, що все зламав

Двійковий пошук історією. Для 1 000 комітів між «працювало» і «зламано» достатньо близько 10 перевірок.

```bash
git bisect start
git bisect bad                 # поточний коміт зламаний
git bisect good v1.3.0         # на цьому тегу все було добре
# Git переходить на коміт посередині: перевірте його, потім
git bisect good                # або: git bisect bad
# … повторюйте до: "9d8e7f6 is the first bad commit"
git bisect reset               # назад туди, звідки почали
git bisect run dotnet test     # автоматизувати: код 0 = good, інший = bad
```

Атомарні коміти роблять відповідь точною.

## git blame: хто змінив цей рядок

```bash
git blame src/Plugins/AccountPlugin.cs
git blame -L 40,60 AccountPlugin.cs      # лише деякі рядки
git blame -w -C AccountPlugin.cs         # ігнорувати пробіли, стежити за перенесеним кодом
```

Використовуйте його, щоб знайти коміт і його повідомлення (*навіщо*), а не щоб звинувачувати людей. IDE показують це прямо в коді («GitLens», «Annotate»).

## git log -S / -G: коли це додали?

```bash
git log -S "ValidateCreditLimit" --oneline     # коміти, що додали чи прибрали рядок
git log -G "credit.?limit" -p                   # регулярний вираз по змінених рядках
```

## git worktree: дві гілки одночасно

```bash
git worktree add ../shop-hotfix main     # друга тека на main, той самий репозиторій
# працюйте там, комітьте, пуште
git worktree remove ../shop-hotfix
```

Без stash і без перебудови стану IDE: ідеально для hotfix, поки збирається функціональність.

## Hooks

Скрипти в `.git/hooks/`, які Git запускає в певні моменти: `pre-commit` (лінт, форматування, блокування секретів), `commit-msg` (формат повідомлення), `pre-push` (запуск тестів). Вони локальні й не версіонуються; команди діляться ними через Husky (Node), pre-commit (Python) або теку `core.hooksPath` у репозиторії. Справжнє забезпечення правил — серверні перевірки (політики гілок, CI).

## Submodules і subtrees

**Submodule** вбудовує інший репозиторій на фіксованому коміті:

```bash
git submodule add https://github.com/contoso/shared-plugins libs/shared
git clone --recurse-submodules <url>
git submodule update --init --recursive
```

Точно, але легко помилитися (від'єднані HEAD, забуті оновлення). **Subtree** зливає файли іншого проєкту у ваш, і для споживачів це простіше. Багато команд обирають замість обох пакети (NuGet, npm).

## Git LFS

Великі бінарні файли (макети, відео, великі тестові дані) назавжди роздувають кожен клон. **Git LFS** зберігає їх на окремому сервері, а в Git лишає маленькі вказівники:

```bash
git lfs install
git lfs track "*.psd"
git add .gitattributes
```

## Підпис комітів і тегів

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git commit -S -m "Signed commit"
git tag -s v2.0.0 -m "Signed release"
```

Хостинги показують позначку «Verified»; правила гілок можуть вимагати підписаних комітів.

## Великі репозиторії

- `git clone --depth 1` (shallow) для CI, якому потрібен лише останній знімок.
- `git clone --filter=blob:none` (partial clone) завантажує вміст файлів на вимогу.
- `git sparse-checkout set src/Plugins` бере лише частину монорепозиторію.
- `git maintenance start` у фоні тримає великий репозиторій швидким.

## Масове переписування історії

Щоб прибрати витік секрету чи величезний файл з **усієї** історії, використовуйте `git filter-repo` (сучасна заміна `filter-branch`) або BFG. Після цього всім треба клонувати заново, тож домовтеся заздалегідь і пам'ятайте: спершу замініть секрет; переписування не скасовує витоку.
