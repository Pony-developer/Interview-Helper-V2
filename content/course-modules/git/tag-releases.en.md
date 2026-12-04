The library's `main` is pushed to `origin`. Mark its releases with tags and publish them:

1. Create an **annotated** tag `v1.0.0` with the message `First stable release` on the commit `Prepare 1.0` (one commit before HEAD).
2. Create a **lightweight** tag `v1.1.0-beta` on the current commit (`Start 1.1 beta`).
3. Push both tags to `origin`.

**Goal:** tag `v1.0.0` (annotated, "First stable release") points at `Prepare 1.0`; tag `v1.1.0-beta` (lightweight) points at `Start 1.1 beta`; both tags exist on `origin`; commits and branches are unchanged; the working tree is clean.
