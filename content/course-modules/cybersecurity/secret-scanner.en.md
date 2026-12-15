Before the team's Dynamics 365 repository goes to a vendor, you write a small secret scanner. `scan(files)` gets an array of `{ path, content }` and returns an array of findings `{ path, line, kind, value }`, where `line` counts from 1 and `value` is the secret itself (the program masks it when printing).

Check every line of every file with these rules, in this order; a line may produce several findings:

| kind | finds | the value is |
| --- | --- | --- |
| `client secret in connection string` | `ClientSecret=…` | the text after `=` up to `;`, `"` or whitespace |
| `password in connection string` | `Password=…` | the same |
| `storage account key` | `AccountKey=…` | the same |
| `SAS key` | `SharedAccessKey=…` | the same |
| `private key` | `-----BEGIN … PRIVATE KEY-----` | the words between `BEGIN ` and `-----` |
| `hard-coded secret` | `secret`, `password`, `apikey`, `api_key`, `api-key` or `token` (any case), then `=` or `:`, then a value in quotes | the text inside the quotes |

Use global regular expressions with `matchAll`. Skip a value that is empty or a **placeholder**: `<…>`, `$(…)`, `#{…}#`, `${…}`, `{{…}}`, `...` or only asterisks.

## Expected output

```text
Integration/local.settings.json:2 client secret in connection string: Xy8Q… (21 chars)
Integration/local.settings.json:3 storage account key: bX9v… (26 chars)
Plugins/ErpClient.cs:3 hard-coded secret: sk_l… (23 chars)
Pipelines/deploy.yml:4 SAS key: K3yV… (18 chars)
Pipelines/deploy.yml:5 password in connection string: Summ… (11 chars)
certs/signing.pem:1 private key: RSA … (15 chars)
6 finding(s) in 4 file(s)
```
