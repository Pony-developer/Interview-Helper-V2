Додайте в конвеєр перевірки безпеки. На кожен **pull request** і раз на **день** (`schedule`):

1. Токен лише читає код.
2. Завдання **`secrets`**: checkout із **повною історією** (`fetch-depth: 0`), далі `gitleaks/gitleaks-action`.
3. Завдання **`dependencies`**: checkout, далі `aquasecurity/trivy-action` із `scan-type: fs`.
4. Завдання **`image`**: checkout, `docker build` образу `shop-api:${{ github.sha }}`, далі `aquasecurity/trivy-action` з `image-ref` того самого образу.
5. Обидва кроки Trivy **падають** (`exit-code: "1"`) лише на `HIGH,CRITICAL` і не скаржаться на те, для чого ще немає виправлення (`ignore-unfixed: true`).
6. Сторонні actions (gitleaks і Trivy) зафіксовано на **повному SHA коміту** (40 шістнадцяткових символів; тут підійде будь-який).
