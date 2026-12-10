Bash передає між командами **текст**, а **PowerShell** — **об'єкти**. Це головне, що треба зрозуміти, решта — словник. PowerShell 7 працює у Windows, Linux і macOS, і саме ним зазвичай автоматизують Azure, Microsoft 365 і Dynamics 365.

## Об'єкти в конвеєрі

```powershell
Get-Process |
  Where-Object WorkingSet64 -gt 500MB |
  Sort-Object WorkingSet64 -Descending |
  Select-Object -First 5 Name, Id, @{ n = 'MB'; e = { [int]($_.WorkingSet64 / 1MB) } }
```

Не треба вирізати стовпці через `awk`: кожен елемент має властивості. Які саме — покаже `Get-Process | Get-Member`.

## Назви

Команди (*cmdlet*) називаються `Дієслово-Іменник`: `Get-Service`, `Set-Content`, `New-Item`, `Remove-Item`. Тож їх можна вгадати або спитати:

```powershell
Get-Command *service*
Get-Help Restart-Service -Examples
```

## Основи мови

```powershell
$name  = "shop"
$ports = 80, 443                          # масив
$tags  = @{ env = 'prod'; team = 'crm' }  # хеш-таблиця

"Hello, $name; first port: $($ports[0])"  # подвійні лапки підставляють
'Hello, $name'                            # одинарні — ні

if ($ports.Count -gt 1 -and $name -like 's*') { 'ok' }
foreach ($p in $ports) { "Port $p" }
```

| | Bash | PowerShell |
| --- | --- | --- |
| Дорівнює | `==` | `-eq` |
| Більше | `-gt` | `-gt` |
| Відповідає шаблону | `[[ $a == s* ]]` | `-like 's*'` |
| Регулярний вираз | `=~` | `-match` |
| І, або | `&&`, `\|\|` | `-and`, `-or` |
| Змінна середовища | `$HOME` | `$env:HOME` |
| Код завершення | `$?` | `$LASTEXITCODE` |

## Функції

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

Типи та атрибути `Validate…` перевіряють аргументи за вас. Повертайте **об'єкти**, а не відформатований текст: тоді результат піде конвеєром далі.

## Пастка: повертається все

Функція повертає **кожне** значення, яке ніхто не перехопив, а не лише те, що після `return`. Забутий `$list.Add(1)` додасть свій результат у вивід. Приглушіть його: `$null = $list.Add(1)`.

## Файли та формати

```powershell
Import-Csv users.csv | Where-Object Active -eq 'yes' | Export-Csv active.csv -NoTypeInformation
$config = Get-Content config.json -Raw | ConvertFrom-Json
$config | ConvertTo-Json -Depth 10 | Set-Content out.json
```

`-Depth` важливий: типово зберігаються лише два рівні, а решта мовчки стає текстом.
