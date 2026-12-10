Add real tests to the shop's CI. On every **pull request**:

1. Job **`integration`**: a **service container** `postgres:17` with the variable `POSTGRES_PASSWORD` set to `test`, port 5432, and a health check (`--health-cmd`, using `pg_isready`). Steps: checkout, `npm ci`, `npm run test:integration` with `DATABASE_URL` pointing at `localhost:5432`.
2. Job **`e2e`**, **after** `integration`: checkout, `npm ci`, `npx playwright install --with-deps`, `npx playwright test`.
3. `e2e` runs in **three parallel parts**: a matrix `shard: [1, 2, 3]` and `--shard=${{ matrix.shard }}/3`. One failed part doesn't stop the others.
4. **Only on failure** the folder `playwright-report/` is uploaded with `actions/upload-artifact`; the artifact's name contains the part number.
5. Each job has a limit: `timeout-minutes`.
