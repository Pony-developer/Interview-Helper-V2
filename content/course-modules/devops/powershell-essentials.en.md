Bash passes **text** between commands; **PowerShell** passes **objects**. That's the main thing to understand, the rest is vocabulary. PowerShell 7 runs on Windows, Linux and macOS, and it's the usual language for automating Azure, Microsoft 365 and Dynamics 365.

## Objects in the pipeline

```powershell
Get-Process |
  Where-Object WorkingSet64 -gt 500MB |
  Sort-Object WorkingSet64 -Descending |
  Select-Object -First 5 Name, Id, @{ n = 'MB'; e = { [int]($_.WorkingSet64 / 1MB) } }
```

No cutting of columns with `awk`: every item has properties. To see which: `Get-Process | Get-Member`.

## Names

Commands (*cmdlets*) are called `Verb-Noun`: `Get-Service`, `Set-Content`, `New-Item`, `Remove-Item`. So you can guess them, or ask:

```powershell
Get-Command *service*
Get-Help Restart-Service -Examples
```

## Basics of the language

```powershell
$name  = "shop"
$ports = 80, 443                          # array
$tags  = @{ env = 'prod'; team = 'crm' }  # hash table

"Hello, $name; first port: $($ports[0])"  # double quotes substitute
'Hello, $name'                            # single quotes don't

if ($ports.Count -gt 1 -and $name -like 's*') { 'ok' }
foreach ($p in $ports) { "Port $p" }
```

| | Bash | PowerShell |
| --- | --- | --- |
| Equal | `==` | `-eq` |
| Greater | `-gt` | `-gt` |
| Matches a template | `[[ $a == s* ]]` | `-like 's*'` |
| Regular expression | `=~` | `-match` |
| And, or | `&&`, `\|\|` | `-and`, `-or` |
| Environment variable | `$HOME` | `$env:HOME` |
| Last exit code | `$?` | `$LASTEXITCODE` |

## Functions

```powershell
function Get-Health {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)] [uri] $Url,
    [ValidateRange(1, 60)] [int] $TimeoutSec = 10
  )
  $response = Invoke-WebRequest -Uri $Url -TimeoutSec $TimeoutSec -SkipHttpErrorCheck
  [pscustomobject]@{ Url = $Url; Status = $response.StatusCode; Ok = $response.StatusCode -eq 200 }
}
```

Types and `Validate…` attributes check the arguments for you. Return **objects** rather than formatted text: then the result can go further down the pipeline.

## Trap: everything is returned

A function returns **every** value that wasn't caught, not only what follows `return`. A forgotten `$list.Add(1)` adds its result to the output. Silence it with `$null = $list.Add(1)`.

## Files and formats

```powershell
Import-Csv users.csv | Where-Object Active -eq 'yes' | Export-Csv active.csv -NoTypeInformation
$config = Get-Content config.json -Raw | ConvertFrom-Json
$config | ConvertTo-Json -Depth 10 | Set-Content out.json
```

`-Depth` matters: by default only two levels are kept, and the rest silently turns into text.
