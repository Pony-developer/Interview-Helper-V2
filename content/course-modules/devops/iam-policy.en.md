A service stores customers' files in the bucket `acme-uploads`. Its present policy allows everything everywhere. Write one with **least privilege** (JSON):

1. Version `2012-10-17`.
2. The service may **read and write** objects (`s3:GetObject`, `s3:PutObject`), but only under the prefix `customers/` of the bucket `acme-uploads`.
3. It may **list** the bucket (`s3:ListBucket`): notice that this action is for the bucket itself, not its objects, so it needs a separate statement. Only with the prefix `customers/*` (a `Condition` with `StringLike` and `s3:prefix`).
4. It may read **one** secret: `secretsmanager:GetSecretValue` for `arn:aws:secretsmanager:eu-central-1:123456789012:secret:shop/db-*`.
5. An explicit **`Deny`** for any action with the bucket over an unencrypted connection: `Condition` → `Bool` → `aws:SecureTransport` is `false`.
6. No `Allow` may contain `*` as a whole action or resource.
