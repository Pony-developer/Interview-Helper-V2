A script that runs unattended, in a pipeline or at night, needs more care than one in your console: nobody will see the red text.

## Errors don't stop the script

PowerShell has two kinds of errors. *Terminating* ones stop; *non-terminating* ones (most cmdlets) only print a message, and the script **goes on**. So at the top write:

```powershell
#Requires -Version 7
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
```

- `Stop` turns every cmdlet error into a terminating one. It's the equivalent of `set -e`.
- `Set-StrictMode` forbids undefined variables, like `set -u`.

**External programs** (`dotnet`, `git`, `pac`) don't obey this: check the exit code yourself.

```powershell
dotnet build -c Release
if ($LASTEXITCODE -ne 0) { throw "The build failed with code $LASTEXITCODE" }
```

In PowerShell 7.4+ one line does it for all: `$PSNativeCommandUseErrorActionPreference = $true`.

## try / catch / finally

```powershell
try {
  $null = New-Item $lock -ItemType File        # fails if it exists
  Update-Database
}
catch {
  Write-Error "Update failed: $_" -ErrorAction Continue
  exit 1                                        # a non-zero code for the pipeline
}
finally {
  Remove-Item $lock -ErrorAction SilentlyContinue
}
```

## Calling an API

```powershell
$headers = @{ Authorization = "Bearer $token"; Prefer = 'odata.include-annotations="*"' }
$url = "$org/api/data/v9.2/accounts?`$select=name&`$top=5"
$result = Invoke-RestMethod -Uri $url -Headers $headers -MaximumRetryCount 3 -RetryIntervalSec 5
$result.value | ForEach-Object name
```

`Invoke-RestMethod` parses JSON by itself. Notice `` `$select ``: the backtick keeps `$` from being read as a variable.

## Token without a password

In Azure, let the machine's own identity sign in:

```powershell
Connect-AzAccount -Identity
$token = (Get-AzAccessToken -ResourceUrl 'https://contoso.crm4.dynamics.com').Token
```

In newer versions of `Az` the token is a `SecureString`: pass it as `-Authentication Bearer -Token $token`.

## Safe by default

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
Remove-OldLogs C:\Logs -WhatIf      # only shows what it would delete
```

`SupportsShouldProcess` gives your function `-WhatIf` and `-Confirm`.

## Good manners

- **PSScriptAnalyzer**: the linter. **Pester**: tests. Run both in CI.
- `Write-Verbose` for details (shown with `-Verbose`), `Write-Error` for trouble. `Write-Host` only for people.
- Secrets: `Get-AzKeyVaultSecret` or the module `SecretManagement`, never in the script.
