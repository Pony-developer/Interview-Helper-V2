**GitLab CI/CD** is built into GitLab. Everything is in one file, `.gitlab-ci.yml`, in the root of the repository.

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

## How it differs from GitHub Actions

| | GitHub Actions | GitLab CI |
| --- | --- | --- |
| File | `.github/workflows/*.yml` | `.gitlab-ci.yml` |
| Order | jobs parallel, `needs` | **stages** in order; `needs` breaks the order |
| Where it runs | a virtual machine | usually a container (`image`) |
| Ready-made blocks | actions | `include`, `extends`, components |
| Condition | `if:` | `rules:` |
| Manual start | environment with approval | `when: manual` |

Jobs of one stage run in parallel; the next stage waits for all of them.

## Useful to know

- **Predefined variables**: `$CI_COMMIT_SHA`, `$CI_COMMIT_BRANCH`, `$CI_REGISTRY_IMAGE`, `$CI_PIPELINE_SOURCE`.
- **Secrets**: Settings → CI/CD → Variables. *Masked* are hidden in logs, *protected* are available only on protected branches.
- **`artifacts`** are passed to later stages automatically; **`cache`** isn't guaranteed.
- **`rules`** replaced the old `only`/`except`.
- **Runner**: the agent; shared (GitLab's) or your own, tagged with `tags`.
- A name starting with a dot (`.base`) is a hidden template for `extends: .base`.

```yaml
.deploy:
  script: ./deploy.sh
deploy-staging: { extends: .deploy, environment: staging }
deploy-prod:    { extends: .deploy, environment: production, when: manual }
```
