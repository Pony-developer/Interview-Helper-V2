Налаштуйте CI для проєкту на Node.js. Workflow має:

1. Запускатися на **push у `main`** і на **кожен pull request**.
2. Давати автоматичному токену лише читання: `permissions: contents: read`.
3. Скасовувати застарілі запуски: `concurrency` з групою, що містить `github.ref`, і `cancel-in-progress: true`.
4. Мати одне завдання `test` на `ubuntu-latest` із **матрицею** версій Node.js `20`, `22` і `24`.
5. Кроки: отримати код, налаштувати Node.js з версією **з матриці** та **кешем npm**, далі `npm ci`, `npm run lint`, `npm test` саме в такому порядку.
