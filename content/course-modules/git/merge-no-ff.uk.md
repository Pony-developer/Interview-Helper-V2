`feature/profile` має два коміти; `main` не рухалася відтоді, як створили гілку, тож звичайний `git merge` зробив би fast-forward. Команда хоче бачити кожну функціональність як коміт злиття.

1. На `main` злийте `feature/profile` так, щоб створився **коміт злиття** з типовим повідомленням Git `Merge branch 'feature/profile'`.
2. Видаліть гілку `feature/profile`.

**Мета:** `main` закінчується комітом злиття `Merge branch 'feature/profile'`, батьки якого — `Initial commit` і `Add avatar to profile`; лишається лише гілка `main`; робоча тека чиста.
