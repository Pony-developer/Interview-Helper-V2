Build the release pipeline of the shop. On a **push to `main`**:

1. Job **`test`**: check out the code, `npm ci`, `npm test`.
2. Job **`image`**, after `test`:
   - may read the code and **write packages** (`permissions`);
   - logs in to `ghcr.io` with `docker/login-action`, the password being the automatic `GITHUB_TOKEN`;
   - builds and **pushes** with `docker/build-push-action`; the tag contains the **commit SHA** (`github.sha`). No `latest`.
3. Job **`deploy`**, after `image`:
   - belongs to the environment `production` (so a person approves it);
   - only **one deployment at a time**: `concurrency` group `production`, without cancelling the running one;
   - runs `kubectl set image deployment/shop-api api=…` with the same SHA and then waits with `kubectl rollout status`.

All jobs run on `ubuntu-latest`.
