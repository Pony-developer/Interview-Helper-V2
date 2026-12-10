A small Node.js API has `package.json`, `package-lock.json` and the code in `src/`. It starts with `node src/server.js` and listens on port 3000. The Dockerfile in the editor works, but every code change takes minutes to build, and containers stop only after a 10-second wait.

Fix it:

1. Base image `node:22-alpine` (a pinned version, not `latest`).
2. Working folder `/app`.
3. **Cache-friendly order**: copy `package.json` and `package-lock.json`, run `npm ci --omit=dev`, and only then copy the rest.
4. Document port `3000`.
5. Run as the user `node`, which the image already has.
6. Start with `CMD` in **exec form**: `node src/server.js`.
