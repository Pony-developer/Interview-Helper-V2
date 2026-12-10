Тепер конвеєр **release**. Злиття в `main` має провести рішення `ContosoSales` в UAT, а потім у продакшн.

1. Запускається від `main`; агенти `windows-latest`.
2. Стадія **`Build`**: встановити інструменти, запакувати теку `$(Build.SourcesDirectory)/solutions/ContosoSales` як **`Managed`** через `PowerPlatformPackSolution@2`, перевірити через `PowerPlatformChecker@2` і опублікувати артефакт `drop`.
3. Стадія **`UAT`** залежить від `Build`: завдання **`deployment`** у середовищі `uat`. Імпортує рішення через `PowerPlatformImportSolution@2` із підключенням `contoso-uat` і файлом налаштувань `uat.json`.
4. Стадія **`Production`** залежить від `UAT`: те саме із середовищем `production`, підключенням `contoso-prod` і `prod.json`. (Схвалення людиною налаштовують в environment.)
5. Обидва імпорти мають `UseDeploymentSettingsFile: true` і `StageAndUpgrade: true`.
6. Пакуйте лише **один раз**: обидва середовища мають отримати той самий файл.
