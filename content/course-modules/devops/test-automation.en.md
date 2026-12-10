A pipeline is worth as much as its tests. If they're weak, automation only delivers bugs faster.

## Which tests run when

| When | What | Time budget |
| --- | --- | --- |
| Before the commit | formatter, linter | seconds |
| Pull request | unit, integration, contract | up to 10 minutes |
| After merge, on staging | end-to-end for the main scenarios | up to 20 minutes |
| At night | full end-to-end, load, security | hours |
| In production | smoke, synthetic monitoring | constantly |

## Integration tests with real dependencies

A mock of the database proves that the code agrees with the mock. Start a real one instead:

```yaml
jobs:
  integration:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_PASSWORD: test
        ports: ["5432:5432"]
        options: >-
          --health-cmd pg_isready --health-interval 5s --health-retries 10
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npm run test:integration
        env:
          DATABASE_URL: postgres://postgres:test@localhost:5432/postgres
```

Or **Testcontainers**: the test itself starts a container, the same on a laptop and in CI.

## Contract tests

Twenty microservices can't all be started for one test. A **contract** (Pact) records what service A expects of service B's answer, and B checks itself against it in its own pipeline. Breaking an API is noticed before deployment.

## End-to-end: few and reliable

- Only the paths that bring money: login, search, purchase.
- Wait for a **condition**, never `sleep 5`.
- Each test creates its own data.
- On failure keep evidence: a screenshot, a video, a trace.

```yaml
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

`if: failure()` matters: without it a step after a failed one doesn't run, and the report vanishes exactly when it's needed.

## Coverage

Coverage shows what is **not** tested; it doesn't show that the rest is tested well. A rule of "90 %" produces tests without assertions. More useful: "coverage of *changed* lines doesn't fall".

## Testing in production

Sounds dangerous, but everyone does it, some knowingly:

- **Smoke test** right after deployment.
- **Synthetic monitoring**: a robot "buys" something every five minutes.
- **Canary**: a small share of real users.
- **Feature flags**: first only for employees.
