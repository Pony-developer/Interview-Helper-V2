You won't design cryptographic algorithms, and you shouldn't. But you'll choose them, configure them and read code that uses them, and interviewers check that you don't mix them up.

## Encoding, hashing, encryption, signing

| | Reversible? | Needs a key? | Used for |
| --- | --- | --- | --- |
| **Encoding** (Base64, URL encoding, hex) | yes, by anyone | no | moving data safely through text formats |
| **Hashing** (SHA-256, SHA-3) | no | no | fingerprints, integrity, deduplication |
| **Password hashing** (Argon2id, bcrypt, scrypt, PBKDF2) | no | no, but uses a salt and is slow on purpose | storing passwords |
| **MAC** (HMAC-SHA256) | no | a shared secret | proving a message came from someone who knows the secret and wasn't changed |
| **Symmetric encryption** (AES-GCM) | yes, with the key | one shared key | data at rest, bulk data |
| **Asymmetric encryption** (RSA-OAEP, ECIES) | yes, with the private key | a key pair | exchanging keys, small secrets |
| **Digital signature** (RSA-PSS, ECDSA, Ed25519) | — | private key signs, public key verifies | JWTs, code signing, certificates |

Base64 isn't protection. A "secret" stored in Base64 is stored in plain text.

## Hashes and passwords

A fast hash like SHA-256 is great for integrity and terrible for passwords: a GPU tries billions per second. Password hashes are **slow** and **salted** (a random value per user, so identical passwords hash differently and precomputed tables don't work). In .NET, `Rfc2898DeriveBytes.Pbkdf2` with a high iteration count, or a vetted Argon2 library; ASP.NET Core Identity's `PasswordHasher` does it for you. Better still: don't store passwords at all, and let Entra ID or the portal's identity provider do it.

## Symmetric encryption done right

- Use **AES-GCM** (authenticated encryption): it detects tampering. Avoid ECB mode and unauthenticated CBC.
- Never reuse a **nonce** with the same key in GCM.
- The hard part is the **key**: keep it in Azure Key Vault or a managed HSM, not next to the data.

Dataverse already encrypts its storage at rest with Microsoft-managed keys (or a customer-managed key in Managed Environments). You add your own encryption only for data that must stay unreadable even to admins of the environment, and then you also lose search and filtering on it.

## Random numbers

Tokens, reset codes, nonces and keys need a **cryptographically secure** generator: `RandomNumberGenerator` in .NET, `crypto.getRandomValues` / `crypto.randomUUID` in JavaScript. `Random` and `Math.random()` are predictable.

## Comparing secrets

`==` on strings stops at the first different character, and the timing leaks how much was right. Compare MACs, tokens and API keys with a constant-time function: `CryptographicOperations.FixedTimeEquals` in .NET, `crypto.timingSafeEqual` in Node.js.

## TLS and certificates

All traffic to Dataverse, Power Pages and your integrations is HTTPS with **TLS 1.2 or 1.3**. TLS gives confidentiality, integrity and server authentication: the server's **certificate**, signed by a trusted certificate authority, proves it is really `contoso.crm4.dynamics.com`.

What developers break:

- turning off certificate validation "for testing" (`ServerCertificateCustomValidationCallback = (...) => true`) and shipping it;
- calling HTTP endpoints from integrations or plug-ins;
- pinning to an old TLS version or cipher in legacy .NET Framework code (target modern frameworks and let the OS choose);
- letting certificates expire: track expiry dates of custom domains, client certificates and SAML signing certificates. This is getting harder to do by hand: a new public TLS certificate may live at most **200 days** since March 2026, 100 days from March 2027 and **47 days** from March 2029. Automate renewal (Key Vault, managed certificates, ACME) and don't pin a certificate in a plug-in or an integration.

## Post-quantum cryptography

A large quantum computer would break RSA and elliptic curves. It doesn't exist yet, but traffic recorded today can be decrypted later ("harvest now, decrypt later"), which matters for data that must stay secret for ten years or more.

- NIST published the replacements in 2024: **ML-KEM** (key exchange, FIPS 203), **ML-DSA** and **SLH-DSA** (signatures, FIPS 204 and 205). .NET 10 has them in `System.Security.Cryptography` (`MLKem`, `MLDsa`).
- AES-256 and SHA-256 stay safe: only the public-key part changes.
- What to do now: list where your solution uses RSA or ECC (certificates, JWT signing, your own encryption), keep algorithms in configuration rather than in code (**crypto agility**), and let the platform handle TLS. Don't write your own hybrid scheme.

## Don't roll your own

Use the platform's primitives (`System.Security.Cryptography`, Web Crypto, Key Vault, the Data Protection API in ASP.NET Core) and well-known libraries. A home-made algorithm, a custom token format or "XOR with a secret" fails in ways that aren't visible until someone attacks it.
