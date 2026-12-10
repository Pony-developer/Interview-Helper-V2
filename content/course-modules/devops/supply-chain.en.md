Your application is perhaps 5 % your code; the other 95 % are other people's packages, base images and CI actions. An attack on them is called a **supply chain attack**.

## How it happens

- **A maintainer is hacked**, and a popular package gets a malicious version.
- **Typosquatting**: `reqeusts` instead of `requests`.
- **Dependency confusion**: a public package has the same name as your internal one.
- **A moved tag** of a CI action steals the secrets of thousands of pipelines (tj-actions, 2025).
- **A long game**: in 2024 an attacker spent two years earning trust in the `xz` project to plant a back door.

## How to defend

**Dependencies**

- A lock file and `npm ci`, not `npm install`: exactly the tested versions.
- Pin: images by digest, actions by SHA.
- Update regularly, but not in the very first hours after a release.
- An internal mirror (Artifactory, Nexus) for large companies.

**Build**

- Runners are clean and disposable.
- The pipeline has minimum rights.
- Nobody merges into `main` without a review.

**Result**

- **SBOM** (Software Bill of Materials): a list of everything inside. When the next Log4Shell appears, you'll answer "are we affected?" in a minute, not a week.
- **Signature** (Sigstore cosign): proves who built the image.
- **Provenance**: which commit and which pipeline it came from. The levels of trust are described by the **SLSA** framework.
- **Admission control**: the cluster refuses to run unsigned images (Kyverno).

```bash
trivy image --format cyclonedx -o sbom.json ghcr.io/acme/shop-api:1.4.2
cosign sign ghcr.io/acme/shop-api@sha256:9b1c…
cosign verify ghcr.io/acme/shop-api@sha256:9b1c… \
  --certificate-identity-regexp "^https://github.com/acme/" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

## The whole chain

```text
 developer ─► review ─► CI: tests, SAST, SCA ─► image ─► scan ─► SBOM + signature
                                                                      │
 production ◄── the cluster verifies the signature ◄── registry ◄─────┘
```
