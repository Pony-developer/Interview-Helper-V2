This script imports a solution. Last week it printed an error and the pipeline still turned green. Repair it:

1. On top: errors stop the script (`$ErrorActionPreference = 'Stop'`) and strict mode is on.
2. Parameters (`param`): `SolutionPath` and `Environment`, both **mandatory**; `Environment` accepts only `dev`, `uat` or `prod` (`ValidateSet`).
3. Fail with `throw` if the file doesn't exist (`Test-Path`).
4. Call `pac solution import` with the variable paths and `--settings-file "settings/$Environment.json"`.
5. After calling `pac` check `$LASTEXITCODE` and `throw` if it isn't 0.
6. The whole thing is in `try`; `catch` writes the error and ends with `exit 1`.
7. No `Write-Host "Done"` after a failure, and no password in the script.
