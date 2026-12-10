Додайте в CI магазину справжні тести. На кожен **pull request**:

1. Завдання **`integration`**: **сервісний контейнер** `postgres:17` зі змінною `POSTGRES_PASSWORD`, що дорівнює `test`, портом 5432 і перевіркою здоров'я (`--health-cmd` із `pg_isready`). Кроки: checkout, `npm ci`, `npm run test:integration` із `DATABASE_URL`, що вказує на `localhost:5432`.
2. Завдання **`e2e`**, **після** `integration`: checkout, `npm ci`, `npx playwright install --with-deps`, `npx playwright test`.
3. `e2e` іде **трьома паралельними частинами**: матриця `shard: [1, 2, 3]` і `--shard=${{ matrix.shard }}/3`. Одна невдала частина не зупиняє інші.
4. **Лише після невдачі** тека `playwright-report/` завантажується через `actions/upload-artifact`; назва артефакту містить номер частини.
5. Кожне завдання має обмеження: `timeout-minutes`.
