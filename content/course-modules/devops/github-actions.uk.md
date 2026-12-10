**GitHub Actions** — вбудований у GitHub CI/CD. Workflow — це YAML-файл у `.github/workflows/`.

```yaml
name: CI

on:                              # коли
  push:
    branches: [main]
  pull_request:

permissions:                     # права автоматичного токена
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest       # на якій машині
    steps:
      - uses: actions/checkout@v5          # отримати код
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
```

## Словник

- **Workflow**: увесь файл. **Event** (`on`): що його запускає.
- **Job**: виконується на власній чистій віртуальній машині. Типово завдання йдуть **паралельно**.
- **Step**: команда (`run`) або готовий блок (`uses`).
- **Action**: готовий блок із Marketplace.

Оскільки кожен job отримує чисту машину, файли самі між ними не передаються: потрібні артефакти або реєстр.

## Порядок завдань

```yaml
jobs:
  test: { … }
  build:
    needs: test                          # після test, якщо він зелений
  deploy:
    needs: [test, build]
    if: github.ref == 'refs/heads/main'  # лише з main
```

## Вирази та змінні

```yaml
env:
  IMAGE: ghcr.io/${{ github.repository }}
steps:
  - run: echo "Commit ${{ github.sha }} by ${{ github.actor }}"
  - run: ./deploy.sh
    env:
      TOKEN: ${{ secrets.DEPLOY_TOKEN }}   # у логу приховано
```

## Поширені тригери

| Тригер | Коли |
| --- | --- |
| `push`, `pull_request` | надіслано код, відкрито pull request |
| `schedule: - cron: "0 3 * * *"` | за розкладом (UTC) |
| `workflow_dispatch` | кнопкою |
| `release`, `push: tags: ["v*"]` | реліз або тег |
| `workflow_call` | з іншого workflow |

## Матриця

Виконати те саме завдання на кількох версіях:

```yaml
strategy:
  fail-fast: false
  matrix:
    node: [20, 22, 24]
    os: [ubuntu-latest, windows-latest]
runs-on: ${{ matrix.os }}
```

Шість паралельних завдань з десятка рядків.

## Сервіси

База для інтеграційних тестів:

```yaml
services:
  postgres:
    image: postgres:17
    env: { POSTGRES_PASSWORD: test }
    ports: ["5432:5432"]
    options: --health-cmd pg_isready --health-interval 5s
```
