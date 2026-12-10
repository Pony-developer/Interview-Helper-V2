## From a merge to production

A typical workflow builds an image once and takes it through the environments:

```yaml
jobs:
  image:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write              # may push to GHCR
    steps:
      - uses: actions/checkout@v5
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    needs: image
    runs-on: ubuntu-latest
    environment: production        # waits for approval
    concurrency: production        # one deployment at a time
    steps:
      - run: ./deploy.sh ${{ github.sha }}
```

- `GITHUB_TOKEN` is created for each run and dies with it: you needn't store a password for the registry.
- An **environment** has its own secrets and rules: "two people must approve", "only from `main`".

## OIDC: the cloud without stored keys

The old way keeps a permanent AWS key in secrets; if it leaks, trouble is guaranteed. With **OpenID Connect** GitHub proves to the cloud which repository and branch is running, and the cloud gives out a token for an hour:

```yaml
permissions:
  id-token: write
  contents: read
steps:
  - uses: aws-actions/configure-aws-credentials@v4
    with:
      role-to-assume: arn:aws:iam::123456789012:role/shop-deploy
      aws-region: eu-central-1
```

## Passing data between jobs

```yaml
  build:
    outputs:
      version: ${{ steps.v.outputs.version }}
    steps:
      - id: v
        run: echo "version=1.4.2" >> "$GITHUB_OUTPUT"
      - uses: actions/upload-artifact@v4
        with: { name: dist, path: dist/ }
  deploy:
    needs: build
    steps:
      - uses: actions/download-artifact@v4
        with: { name: dist }
      - run: echo "${{ needs.build.outputs.version }}"
```

## Don't repeat yourself

| | Reusable workflow | Composite action |
| --- | --- | --- |
| Contains | whole jobs | several steps |
| Called from | a job: `uses: ./.github/workflows/x.yml` | a step |
| For | a standard company pipeline | "install and configure" |

## Security: three traps

1. **Third-party actions run with your secrets.** A tag can be moved to malicious code, so pin them to a full commit SHA: `uses: owner/action@3f2a9c1…`.
2. **`pull_request_target`** runs with secrets. Never check out and run the pull request's code in it.
3. **Script injection.** `run: echo "${{ github.event.pull_request.title }}"` inserts a stranger's text straight into the shell. Pass it through `env` and use `"$TITLE"`.
