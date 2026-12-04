Репозиторій Contoso для Dynamics 365 використовує Git Flow з префіксом тегів версій `v` (уже налаштовано). `develop` містить завершену функціональність `Add credit limit plug-in`. Розпаковане рішення має `<Version>1.3.0.0</Version>` у `src/Solutions/Contoso/Other/Solution.xml`. У теці також є залишки збірки (DLL у `bin/` та експортований `.zip`); вони ігноруються й мають лишатися поза Git.

Випустіть версію **1.4.0** інструментом git flow:

1. Виконайте `git status`: робоча тека має бути чистою, попри результати збірки.
2. Почніть реліз `1.4.0`.
3. Змініть версію рішення на `1.4.0.0` і закомітьте як `Bump solution version to 1.4.0.0`.
4. Завершіть реліз із повідомленням тегу `Contoso solution 1.4.0.0`.

**Мета:** `main` закінчується `Merge branch 'release/1.4.0'` з тегом `v1.4.0` (анотований, «Contoso solution 1.4.0.0»); `develop` закінчується `Merge tag 'v1.4.0' into develop`; `Solution.xml` містить `<Version>1.4.0.0</Version>`; `.zip` і DLL досі не закомічено; HEAD на `develop`; робоча тека чиста.

Підказка: `sed -i 's/1.3.0.0/1.4.0.0/' src/Solutions/Contoso/Other/Solution.xml`.
