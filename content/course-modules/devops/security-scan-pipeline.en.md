Add security checks to the pipeline. On every **pull request** and once a **day** (`schedule`):

1. The token reads the code only.
2. Job **`secrets`**: checkout with the **full history** (`fetch-depth: 0`), then `gitleaks/gitleaks-action`.
3. Job **`dependencies`**: checkout, then `aquasecurity/trivy-action` with `scan-type: fs`.
4. Job **`image`**: checkout, `docker build` of the image `shop-api:${{ github.sha }}`, then `aquasecurity/trivy-action` with `image-ref` of the same image.
5. Both Trivy steps **fail** (`exit-code: "1"`) only for `HIGH,CRITICAL`, and don't complain about what has no fix yet (`ignore-unfixed: true`).
6. Third-party actions (gitleaks and Trivy) are pinned to a **full commit SHA** (40 hexadecimal characters; here any will do).
