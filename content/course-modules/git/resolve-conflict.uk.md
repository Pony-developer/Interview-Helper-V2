У `main` ціна на хліб зросла до 27; у `feature/discount` вона знизилася до 20 і додали сир. Злийте функціональність у `main`. Обидві гілки змінили той самий рядок, тож буде конфлікт.

1. Виконайте `git merge feature/discount` і подивіться на конфлікт (`git status`, `cat prices.txt`).
2. Розв'яжіть його: бізнес погодився на `bread 22`. Кінцевий файл має бути точно таким:

```text
apple 10
bread 22
milk 30
cheese 50
```

3. Позначте файл розв'язаним і завершіть злиття **з типовим повідомленням Git** (`Merge branch 'feature/discount'`).
4. Видаліть гілку `feature/discount`.

**Мета:** `main` закінчується комітом злиття `Merge branch 'feature/discount'` (батьки: `Bread got more expensive` і `Discount on bread, add cheese`), `prices.txt` має вміст, наведений вище, лишається лише `main`, робоча тека чиста.

Підказка: `git commit --no-edit` (або `git merge --continue`) завершує злиття з підготовленим повідомленням.
