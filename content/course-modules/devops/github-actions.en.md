**GitHub Actions** is the CI/CD built into GitHub. A workflow is a YAML file in `.github/workflows/`.

```yaml
name: CI

on:                              # when
  push:
    branches: [main]
  pull_request:

permissions:                     # rights of the automatic token
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest       # on which machine
    steps:
      - uses: actions/checkout@v5          # get the code
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
```

## Vocabulary

- **Workflow**: the whole file. **Event** (`on`): what starts it.
- **Job**: runs on its own fresh virtual machine. Jobs are **parallel** by default.
- **Step**: a command (`run`) or a ready-made block (`uses`).
- **Action**: a reusable block from the Marketplace.

Because each job gets a clean machine, files don't pass from one to another by themselves: use artifacts or the registry.

## Order of jobs

```yaml
jobs:
  test: { … }
  build:
    needs: test                          # after test, if it's green
  deploy:
    needs: [test, build]
    if: github.ref == 'refs/heads/main'  # only from main
```

## Expressions and variables

```yaml
env:
  IMAGE: ghcr.io/${{ github.repository }}
steps:
  - run: echo "Commit ${{ github.sha }} by ${{ github.actor }}"
  - run: ./deploy.sh
    env:
      TOKEN: ${{ secrets.DEPLOY_TOKEN }}   # masked in the log
```

## Common triggers

| Trigger | When |
| --- | --- |
| `push`, `pull_request` | pushing code, a pull request |
| `schedule: - cron: "0 3 * * *"` | on a schedule (UTC) |
| `workflow_dispatch` | by a button |
| `release`, `push: tags: ["v*"]` | a release or a tag |
| `workflow_call` | from another workflow |

## Matrix

Run the same job on several versions:

```yaml
strategy:
  fail-fast: false
  matrix:
    node: [20, 22, 24]
    os: [ubuntu-latest, windows-latest]
runs-on: ${{ matrix.os }}
```

That's six parallel jobs from a dozen lines.

## Services

A database for integration tests:

```yaml
services:
  postgres:
    image: postgres:17
    env: { POSTGRES_PASSWORD: test }
    ports: ["5432:5432"]
    options: --health-cmd pg_isready --health-interval 5s
```
