Скрипт, що працює без нагляду, у конвеєрі чи вночі, потребує більшої уваги, ніж у вашій консолі: червоного тексту ніхто не побачить.

## Помилки не зупиняють скрипт

У PowerShell два види помилок. *Завершальні* (terminating) зупиняють, а *незавершальні* (більшість cmdlet) лише друкують повідомлення, і скрипт **іде далі**. Тож на початку пишіть:

```powershell
#Requires -Version 7
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
```

- `Stop` робить кожну помилку cmdlet завершальною. Це відповідник `set -e`.
- `Set-StrictMode` забороняє невизначені змінні, як `set -u`.

**Зовнішні програми** (`dotnet`, `git`, `pac`) цьому не підкоряються: перевіряйте код завершення самі.

```powershell
dotnet build -c Release
if ($LASTEXITCODE -ne 0) { throw "The build failed with code $LASTEXITCODE" }
```

У PowerShell 7.4+ один рядок робить це для всіх: `$PSNativeCommandUseErrorActionPreference = $true`.

## try / catch / finally

```powershell
try {
  $null = New-Item $lock -ItemType File        # помилка, якщо вже є
  Update-Database
}
catch {
  Write-Error "Update failed: $_" -ErrorAction Continue
  exit 1                                        # ненульовий код для конвеєра
}
finally {
  Remove-Item $lock -ErrorAction SilentlyContinue
}
```

## Виклик API

```powershell
$headers = @{ Authorization = "Bearer $token"; Prefer = 'odata.include-annotations="*"' }
$url = "$org/api/data/v9.2/accounts?`$select=name&`$top=5"
$result = Invoke-RestMethod -Uri $url -Headers $headers -MaximumRetryCount 3 -RetryIntervalSec 5
$result.value | ForEach-Object name
```

`Invoke-RestMethod` сам розбирає JSON. Зверніть увагу на `` `$select ``: зворотний апостроф не дає прочитати `$` як змінну.

## Токен без пароля

В Azure хай входить власна ідентичність машини:

```powershell
Connect-AzAccount -Identity
$token = (Get-AzAccessToken -ResourceUrl 'https://contoso.crm4.dynamics.com').Token
```

У новіших версіях `Az` токен — це `SecureString`: передавайте його як `-Authentication Bearer -Token $token`.

## Безпечно за замовчуванням

```powershell
function Remove-OldLogs {
  [CmdletBinding(SupportsShouldProcess)]
  param([Parameter(Mandatory)][string] $Path, [int] $Days = 30)

  Get-ChildItem $Path -Filter *.log |
    Where-Object LastWriteTime -lt (Get-Date).AddDays(-$Days) |
    ForEach-Object {
      if ($PSCmdlet.ShouldProcess($_.FullName, 'Delete')) { Remove-Item $_ }
    }
}
Remove-OldLogs C:\Logs -WhatIf      # лише показує, що видалив би
```

`SupportsShouldProcess` дає вашій функції `-WhatIf` і `-Confirm`.

## Добрі манери

- **PSScriptAnalyzer** — лінтер, **Pester** — тести. Запускайте обидва в CI.
- `Write-Verbose` для подробиць (видно з `-Verbose`), `Write-Error` для бід. `Write-Host` лише для людей.
- Секрети: `Get-AzKeyVaultSecret` або модуль `SecretManagement`, ніколи в скрипті.
