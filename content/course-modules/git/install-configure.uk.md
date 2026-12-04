## Встановлення Git

- **Windows**: встановіть *Git for Windows* (git-scm.com). У комплекті Git, Git Bash (Unix-подібний термінал) і Git Credential Manager, який входить у GitHub та Azure DevOps. Visual Studio й VS Code використовують той самий Git.
- **macOS**: `xcode-select --install` або `brew install git`.
- **Linux**: менеджер пакетів, наприклад `sudo apt install git`.

Перевірте, що все працює:

```bash
git --version
```

## Хто ви

Кожен коміт записує автора. Задайте ім'я та e-mail один раз на машину:

```bash
git config --global user.name "Olena Koval"
git config --global user.email "olena@contoso.com"
```

Використовуйте e-mail, який знає ваш Git-хостинг, щоб коміти прив'язувалися до вашого акаунта. Хибну особу легко задати й неприємно виправляти в історії потім.

## Три рівні конфігурації

| Рівень | Прапорець | Де зберігається | Діє на |
|---|---|---|---|
| system | `--system` | тека встановлення Git | усіх користувачів машини |
| global | `--global` | `~/.gitconfig` | усі ваші репозиторії |
| local | `--local` (за замовчуванням) | `.git/config` | один репозиторій |

Перемагає найконкретніший рівень. Робочий репозиторій може перевизначити e-mail:

```bash
git config user.email "olena@contoso-partner.com"   # лише в цьому репозиторії
git config --list --show-origin                       # що й де задано
```

## Налаштування, які варто задати

```bash
git config --global init.defaultBranch main     # нові репозиторії починаються з main
git config --global core.editor "code --wait"   # VS Code як редактор
git config --global pull.rebase true            # pull робить rebase замість merge (модуль «Віддалені репозиторії»)
git config --global fetch.prune true            # забувати видалені віддалені гілки
```

### Кінці рядків у Windows

Windows використовує кінці рядків CRLF, Linux і macOS — LF. Щоб кожен рядок не показувався зміненим:

```bash
git config --global core.autocrlf true    # Windows: CRLF у файлах, LF у репозиторії
git config --global core.autocrlf input   # macOS/Linux: ніколи не записувати CRLF у репозиторій
```

Ще краще — закомітити файл `.gitattributes`, щоб правило подорожувало разом із репозиторієм: `* text=auto`.

## Аліаси

Скорочення для довгих команд:

```bash
git config --global alias.st "status -sb"
git config --global alias.lg "log --oneline --graph --all --decorate"
git lg
```

## Довідка

```bash
git help commit        # повна сторінка довідки
git commit -h          # короткий перелік параметрів
```

## Графічні інструменти

Visual Studio, VS Code, Rider, GitHub Desktop, Fork і SourceTree всередині запускають той самий Git. Спершу вивчіть командний рядок: саме це за вас робить кожен інструмент, саме його ви використовуватимете на build-серверах, і саме про нього питають на співбесідах.
