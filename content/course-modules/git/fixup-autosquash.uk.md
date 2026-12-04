У `feature/auth` ви закомітили `Add login form`, а потім `Add password reset`. Тепер помітили помилку **в старішому коміті**: `login.html` містить `Logn` замість `Login`. Гілку ще не запушено.

Виправте так, щоб помилка ніколи не з'являлася в історії:

1. Виправте `login.html` (`Logn` → `Login`).
2. Закомітьте виправлення як **fixup** для `Add login form`.
3. Влийте fixup у його ціль інтерактивним rebase на `main` з autosquash.

**Мета:** у `feature/auth` рівно два коміти поверх `Initial commit`: `Add login form` (додає `login.html`, де вже `<form>Login</form>`) і `Add password reset`. Коміту `fixup!` не лишилося. `main` не змінено, HEAD на `feature/auth`, робоча тека чиста.

Підказка: `git commit -a --fixup <commit>`, потім `git rebase -i --autosquash main`.
