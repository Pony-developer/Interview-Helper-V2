Write a declarative `Jenkinsfile`:

1. Runs on any agent, with a **timeout** of 30 minutes.
2. Stage **`Test`** runs `npm ci` and `npm test`.
3. Stage **`Build`** runs `docker build` with the tag `shop:${GIT_COMMIT}`.
4. Stage **`Deploy`** runs **only on the branch `main`**, first **asks a person** for confirmation (`input`), then runs `./deploy.sh`.
5. The deploy token with the id `deploy-token` is taken from Jenkins credentials (`withCredentials` or `credentials(...)`).
6. After **every** build, successful or not, the workspace is cleaned with `cleanWs()`.
