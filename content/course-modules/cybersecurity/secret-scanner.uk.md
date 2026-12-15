Перш ніж репозиторій Dynamics 365 команди потрапить до постачальника, ви пишете невеликий сканер секретів. `scan(files)` отримує масив `{ path, content }` і повертає масив знахідок `{ path, line, kind, value }`, де `line` рахується від 1, а `value` — сам секрет (програма маскує його під час виводу).

Перевірте кожен рядок кожного файлу цими правилами в такому порядку; один рядок може дати кілька знахідок:

| kind | знаходить | значення — це |
| --- | --- | --- |
| `client secret in connection string` | `ClientSecret=…` | текст після `=` до `;`, `"` чи пробільного символу |
| `password in connection string` | `Password=…` | те саме |
| `storage account key` | `AccountKey=…` | те саме |
| `SAS key` | `SharedAccessKey=…` | те саме |
| `private key` | `-----BEGIN … PRIVATE KEY-----` | слова між `BEGIN ` і `-----` |
| `hard-coded secret` | `secret`, `password`, `apikey`, `api_key`, `api-key` чи `token` (у будь-якому регістрі), далі `=` чи `:`, далі значення в лапках | текст у лапках |

Використовуйте глобальні регулярні вирази з `matchAll`. Пропускайте порожнє значення або **заповнювач**: `<…>`, `$(…)`, `#{…}#`, `${…}`, `{{…}}`, `...` чи лише зірочки.

## Очікуваний вивід

```text
Integration/local.settings.json:2 client secret in connection string: Xy8Q… (21 chars)
Integration/local.settings.json:3 storage account key: bX9v… (26 chars)
Plugins/ErpClient.cs:3 hard-coded secret: sk_l… (23 chars)
Pipelines/deploy.yml:4 SAS key: K3yV… (18 chars)
Pipelines/deploy.yml:5 password in connection string: Summ… (11 chars)
certs/signing.pem:1 private key: RSA … (15 chars)
6 finding(s) in 4 file(s)
```
