Publish a version of an image automatically when a **tag** like `v2.5.0` is pushed:

1. The workflow starts only on tags `v*.*.*`.
2. Rights: `contents: write` (to create a release) and `packages: write`.
3. One job **`release`** on `ubuntu-latest`: checkout, then `docker/login-action` to `ghcr.io` with the automatic token.
4. **`docker/metadata-action`** with the step id **`meta`**: the image `ghcr.io/acme/shop-api`; tags in the form `type=semver,pattern={{version}}` **and** `type=semver,pattern={{major}}.{{minor}}`, so both `2.5.0` and `2.5` are published.
5. **`docker/build-push-action`**: pushes; the tags come from the step `meta` (`steps.meta.outputs.tags`); for two platforms, `linux/amd64,linux/arm64` (so `docker/setup-buildx-action` is needed before it; QEMU would be needed as well, but you may leave it out here).
6. The last step creates a GitHub release with a list of changes: `gh release create "$TAG" --generate-notes`, with `TAG` from `github.ref_name` and `GH_TOKEN` passed through `env`.
