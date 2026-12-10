Teach Dependabot to help rather than annoy. Write `.github/dependabot.yml`:

1. Version of the format: `2`.
2. **npm** in the root folder (`/`): checked **weekly**, at most **5** open pull requests. Minor and patch updates are gathered in **one group** called `minor-and-patch` (`update-types`).
3. New versions aren't proposed in the first **7 days** after release: `cooldown` with `default-days: 7`.
4. **docker** in the root folder: weekly.
5. **github-actions** in the root folder: weekly, all in one group (`patterns: ["*"]`).
6. npm's pull requests get the label `dependencies`.
