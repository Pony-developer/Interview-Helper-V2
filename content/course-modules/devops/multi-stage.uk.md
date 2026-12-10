Щоб зібрати програму, потрібні компілятори, SDK і залежності для розробки. Щоб запустити — майже нічого з цього. **Багатоетапна збірка** (multi-stage) використовує один образ для збірки, а інший, малий, для запуску.

```dockerfile
# ── етап 1: збірка ───────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY Shop.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /out --no-restore

# ── етап 2: запуск ───────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /out .
USER app
ENTRYPOINT ["dotnet", "Shop.dll"]
```

Кожен `FROM` починає новий етап. Образом стає лише **останній**; з решти ви берете саме те, що назвали в `COPY --from`.

## Що це дає

| | Один етап | Багато етапів |
| --- | --- | --- |
| Розмір | ~900 МБ | ~220 МБ |
| В образі | SDK, код, кеші | середовище виконання й програма |
| Поверхня атаки | велика | мала |

Скомпільована програма на Go може працювати навіть на `scratch`, порожньому образі, і важити 10 МБ.

## Який образ узяти для запуску

| База | Розмір | Примітки |
| --- | --- | --- |
| `debian`, `ubuntu` | середній | усе працює, зручно діагностувати |
| `*-slim` | малий | безпечний типовий вибір |
| `*-alpine` | дуже малий | `musl` замість `glibc`: деякі нативні пакети ламаються чи сповільнюються |
| `distroless` | дуже малий | без оболонки й менеджера пакетів: найбезпечніше, але важче діагностувати |
| `scratch` | нуль | лише для статичних бінарників |

## Приклад для frontend

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

У кінцевому образі Node.js немає взагалі, лише nginx і статичні файли.

## Додаткові прийоми

- `docker build --target build .` зупиняється на етапі: зручно для тестів у CI.
- `COPY --from=nginx:1.27 /etc/nginx/nginx.conf .` копіює з будь-якого образу.
- `RUN --mount=type=cache,target=/root/.npm npm ci` зберігає кеш пакетів між збірками, не кладучи його в шар.
