Write `.gitlab-ci.yml` for a Python service:

1. Three stages in order: `test`, `build`, `deploy`.
2. Job **`unit-tests`** (stage `test`), image `python:3.13-slim`: `pip install -r requirements.txt`, then `pytest`.
3. Job **`build-image`** (stage `build`): builds and pushes the image `$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA`.
4. Job **`deploy-prod`** (stage `deploy`): runs `./deploy.sh`, belongs to the environment `production`, and starts **manually**.
5. `build-image` and `deploy-prod` exist only on the **default branch**: use `rules` comparing `$CI_COMMIT_BRANCH` with `$CI_DEFAULT_BRANCH`. Don't use the old `only`.
