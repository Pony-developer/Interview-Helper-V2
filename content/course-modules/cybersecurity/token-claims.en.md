An Azure Function exposes an orders API (`api://contoso-orders`) to a Power Pages site and to a sync job. The authentication library has already checked the signature of each token and decoded its claims. Write `check(claims, config)`, which checks the rest and returns one line. Stop at the first problem, in this order:

1. `tid` is not `config.tenantId`: `rejected: wrong tenant`.
2. `iss` is neither `https://login.microsoftonline.com/<tenantId>/v2.0` nor `https://sts.windows.net/<tenantId>/`: `rejected: wrong issuer`.
3. `aud` (a string, or an array of strings) doesn't contain `config.audience`: `rejected: wrong audience`.
4. `exp` is missing, or `exp + clockSkew <= now`: `rejected: expired`.
5. `nbf` is present and `nbf - clockSkew > now`: `rejected: not yet valid`.
6. If `scp` (a space-separated string) is present, it's a user's call: without `config.requiredScope` in it, `rejected: missing scope <scope>`; otherwise `OK user <preferred_username>`.
7. Otherwise, if `roles` (an array) is present, it's an app's call: without `config.requiredRole`, `rejected: missing role <role>`; otherwise `OK app <azp>`.
8. Neither: `rejected: no permissions in token`.

## Expected output

```text
OK user anna@contoso.com
OK app 3c4d5e6f-aaaa-4bbb-8ccc-dddeeefff000
rejected: wrong audience
rejected: wrong tenant
rejected: wrong issuer
OK user bohdan@contoso.com
rejected: expired
rejected: not yet valid
rejected: missing scope Orders.Read
rejected: missing role Orders.Sync
rejected: no permissions in token
```
