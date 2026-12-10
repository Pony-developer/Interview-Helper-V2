Напишіть конвеєр **export** в Azure DevOps для рішення `ContosoSales`:

1. Запускається лише вручну (`trigger: none`) на `windows-latest`.
2. Checkout зберігає облікові дані (`persistCredentials: true`), щоб пізніший крок міг виконати push.
3. Перше завдання Power Platform встановлює інструменти: `PowerPlatformToolInstaller@2`.
4. Експортуйте **двічі** через `PowerPlatformExportSolution@2` із service connection `contoso-dev` (`authenticationType: PowerPlatformSPN`): **unmanaged** у `$(Build.ArtifactStagingDirectory)/ContosoSales.zip` і **managed** у `…/ContosoSales_managed.zip`.
5. Розпакуйте обидва через `PowerPlatformUnpackSolution@2` (`SolutionType: Both`) у `$(Build.SourcesDirectory)/solutions/ContosoSales`.
6. Останній крок — скрипт, що комітить і надсилає в **нову гілку**, а не в `main`: назва гілки містить `$(Build.BuildId)`.
