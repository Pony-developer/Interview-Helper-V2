Set up CI for a Node.js project. The workflow must:

1. Run on a **push to `main`** and on **every pull request**.
2. Give the automatic token read-only access: `permissions: contents: read`.
3. Cancel outdated runs: `concurrency` with a group that contains `github.ref` and `cancel-in-progress: true`.
4. Have one job `test` on `ubuntu-latest` with a **matrix** of Node.js versions `20`, `22` and `24`.
5. Steps: check out the code, set up Node.js with the version **from the matrix** and the **npm cache**, then `npm ci`, `npm run lint`, `npm test`, in this order.
