## Від злиття до продакшну

Типовий workflow збирає образ один раз і проводить його через середовища:

```yaml
jobs:
  image:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write              # може завантажувати в GHCR
    steps:
      - uses: actions/checkout@v5
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    needs: image
    runs-on: ubuntu-latest
    environment: production        # чекає на схвалення
    concurrency: production        # одне розгортання за раз
    steps:
      - run: ./deploy.sh ${{ github.sha }}
```

- `GITHUB_TOKEN` створюється для кожного запуску й зникає разом із ним: пароль до реєстру зберігати не треба.
- **Environment** має власні секрети та правила: «мають схвалити двоє», «лише з `main`».

## OIDC: хмара без збережених ключів

Старий спосіб — тримати в секретах постійний ключ AWS; якщо він витече, біди не минути. З **OpenID Connect** GitHub доводить хмарі, який репозиторій і гілка виконуються, а хмара видає токен на годину:

```yaml
permissions:
  id-token: write
  contents: read
steps:
  - uses: aws-actions/configure-aws-credentials@v4
    with:
      role-to-assume: arn:aws:iam::123456789012:role/shop-deploy
      aws-region: eu-central-1
```

## Передача даних між завданнями

```yaml
  build:
    outputs:
      version: ${{ steps.v.outputs.version }}
    steps:
      - id: v
        run: echo "version=1.4.2" >> "$GITHUB_OUTPUT"
      - uses: actions/upload-artifact@v4
        with: { name: dist, path: dist/ }
  deploy:
    needs: build
    steps:
      - uses: actions/download-artifact@v4
        with: { name: dist }
      - run: echo "${{ needs.build.outputs.version }}"
```

## Не повторюйтеся

| | Reusable workflow | Composite action |
| --- | --- | --- |
| Містить | цілі завдання | кілька кроків |
| Викликається | з job: `uses: ./.github/workflows/x.yml` | з кроку |
| Для чого | стандартний конвеєр компанії | «встановити й налаштувати» |

## Безпека: три пастки

1. **Сторонні actions виконуються з вашими секретами.** Тег можуть перемістити на шкідливий код, тож фіксуйте повний SHA коміту: `uses: owner/action@3f2a9c1…`.
2. **`pull_request_target`** виконується із секретами. Ніколи не запускайте в ньому код із pull request.
3. **Ін'єкція в скрипт.** `run: echo "${{ github.event.pull_request.title }}"` вставляє чужий текст просто в оболонку. Передайте його через `env` і використайте `"$TITLE"`.
