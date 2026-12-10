Побудуйте конвеєр релізу магазину. На **push у `main`**:

1. Завдання **`test`**: отримати код, `npm ci`, `npm test`.
2. Завдання **`image`**, після `test`:
   - може читати код і **писати пакети** (`permissions`);
   - входить у `ghcr.io` через `docker/login-action`, пароль — автоматичний `GITHUB_TOKEN`;
   - збирає й **завантажує** образ через `docker/build-push-action`; тег містить **SHA коміту** (`github.sha`). Без `latest`.
3. Завдання **`deploy`**, після `image`:
   - належить середовищу `production` (тобто його схвалює людина);
   - лише **одне розгортання за раз**: `concurrency` із групою `production`, без скасування поточного;
   - виконує `kubectl set image deployment/shop-api api=…` з тим самим SHA, а потім чекає через `kubectl rollout status`.

Усі завдання — на `ubuntu-latest`.
