Перед збіркою конвеєр переглядає файл блокування й вирішує, чи можна встановлювати ці пакети. Напишіть `gate(packages, policy)`, що повертає масив рядків.

Кожен пакет має `name`, `version`, `published` (дата ISO), `resolved` (адреса завантаження), `integrity` та `installScript` (виконує код під час встановлення). Для кожного, у заданому порядку, поверніть `<name>@<version>: <вердикт>`. Діє перше правило, що підійшло:

1. `name@version` є в `policy.knownBad`: `blocked: known malicious version`.
2. `resolved` не починається з `policy.registry`: `blocked: comes from <host>`. Порівнюйте весь префікс разом зі скісною рискою: `registry.npmjs.org.evil.example` — це інший хост.
3. `integrity` немає або воно не починається з `sha512-`: `blocked: no sha512 integrity`.
4. Є скрипт встановлення, а назви немає в `policy.allowScripts`: `blocked: install script`.
5. На момент `policy.now` пакет молодший за `policy.minAgeDays` повних днів, і `name@version` немає в `policy.urgent`: `wait: <n> more day(s)`, де `n` — це `minAgeDays` мінус вік.
6. Інакше: `OK`.

Останній рядок — `Build: allowed`, якщо всі пакети `OK`, інакше `Build: stopped (<b> blocked, <w> waiting)`.

Пакет, якому рівно `minAgeDays` днів, підходить.

## Очікуваний вивід

```text
react@19.2.0: OK
grid-tools@4.2.1: blocked: known malicious version
esbuild@0.30.1: OK
map-widget@2.0.0: blocked: comes from cdn.map-widget.example
form-kit@5.1.0: wait: 4 more day(s)
old-chart@1.0.4: blocked: no sha512 integrity
pdf-maker@7.3.0: blocked: install script
date-kit@3.0.5: OK
csv-lite@1.4.0: OK
evil-mirror@1.0.0: blocked: comes from registry.npmjs.org.evil.example
Build: stopped (5 blocked, 1 waiting)
Build: allowed
```
