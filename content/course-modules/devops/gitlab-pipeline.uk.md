Напишіть `.gitlab-ci.yml` для сервісу на Python:

1. Три стадії по черзі: `test`, `build`, `deploy`.
2. Завдання **`unit-tests`** (стадія `test`), образ `python:3.13-slim`: `pip install -r requirements.txt`, потім `pytest`.
3. Завдання **`build-image`** (стадія `build`): збирає й завантажує образ `$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA`.
4. Завдання **`deploy-prod`** (стадія `deploy`): виконує `./deploy.sh`, належить середовищу `production` і запускається **вручну**.
5. `build-image` і `deploy-prod` існують лише в **типовій гілці**: використайте `rules`, що порівнюють `$CI_COMMIT_BRANCH` із `$CI_DEFAULT_BRANCH`. Не використовуйте старе `only`.
