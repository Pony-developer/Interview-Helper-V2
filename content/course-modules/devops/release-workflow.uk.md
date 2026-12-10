Автоматично публікуйте версію образу, коли надсилають **тег** на кшталт `v2.5.0`:

1. Workflow запускається лише на теги `v*.*.*`.
2. Права: `contents: write` (щоб створити реліз) і `packages: write`.
3. Одне завдання **`release`** на `ubuntu-latest`: checkout, далі `docker/login-action` у `ghcr.io` з автоматичним токеном.
4. **`docker/metadata-action`** з id кроку **`meta`**: образ `ghcr.io/acme/shop-api`; теги у формі `type=semver,pattern={{version}}` **і** `type=semver,pattern={{major}}.{{minor}}`, тобто публікуються і `2.5.0`, і `2.5`.
5. **`docker/build-push-action`**: завантажує; теги беруться з кроку `meta` (`steps.meta.outputs.tags`); для двох платформ, `linux/amd64,linux/arm64` (тож перед ним потрібен `docker/setup-buildx-action`; потрібен був би ще й QEMU, але тут його можна не писати).
6. Останній крок створює реліз GitHub із переліком змін: `gh release create "$TAG" --generate-notes`, де `TAG` із `github.ref_name`, а `GH_TOKEN` передано через `env`.
