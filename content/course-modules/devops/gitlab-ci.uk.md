**GitLab CI/CD** вбудовано в GitLab. Усе лежить в одному файлі `.gitlab-ci.yml` у корені репозиторію.

```yaml
stages: [test, build, deploy]

default:
  image: node:22-alpine

test:
  stage: test
  cache:
    key:
      files: [package-lock.json]
    paths: [.npm/]
  script:
    - npm ci --cache .npm
    - npm test

build:
  stage: build
  image: docker:27
  services: [docker:27-dind]
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA" .
    - docker push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

deploy:
  stage: deploy
  environment:
    name: production
    url: https://shop.example.com
  script: ./deploy.sh "$CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
```

## Чим відрізняється від GitHub Actions

| | GitHub Actions | GitLab CI |
| --- | --- | --- |
| Файл | `.github/workflows/*.yml` | `.gitlab-ci.yml` |
| Порядок | завдання паралельно, `needs` | **стадії** по черзі; `needs` порушує порядок |
| Де виконується | віртуальна машина | зазвичай контейнер (`image`) |
| Готові блоки | actions | `include`, `extends`, компоненти |
| Умова | `if:` | `rules:` |
| Ручний запуск | environment зі схваленням | `when: manual` |

Завдання однієї стадії йдуть паралельно; наступна стадія чекає на всі.

## Корисно знати

- **Готові змінні**: `$CI_COMMIT_SHA`, `$CI_COMMIT_BRANCH`, `$CI_REGISTRY_IMAGE`, `$CI_PIPELINE_SOURCE`.
- **Секрети**: Settings → CI/CD → Variables. *Masked* приховані в логах, *protected* доступні лише в захищених гілках.
- **`artifacts`** автоматично передаються наступним стадіям; **`cache`** не гарантований.
- **`rules`** замінили старі `only`/`except`.
- **Runner**: агент; спільний (від GitLab) або власний, вибирається через `tags`.
- Назва з крапкою (`.base`) — прихований шаблон для `extends: .base`.

```yaml
.deploy:
  script: ./deploy.sh
deploy-staging: { extends: .deploy, environment: staging }
deploy-prod:    { extends: .deploy, environment: production, when: manual }
```
