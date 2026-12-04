`feature/newsletter` працює, але її історія — три безладні коміти: `wip`, `wip 2`, `fix typo`. Перенесіть її в `main` **одним** чистим комітом.

1. На `main` зробіть squash-злиття `feature/newsletter`.
2. Закомітьте результат з повідомленням `Add newsletter signup`.
3. Видаліть `feature/newsletter` (після squash Git відмовить у звичайному `-d`; ви знаєте чому).

**Мета:** у `main` є `Initial commit`, а потім `Add newsletter signup` — один коміт (з одним батьком), що додає `signup.html` з усіма трьома рядками; коміти `wip` не належать жодній гілці; лишається лише `main`; робоча тека чиста.
