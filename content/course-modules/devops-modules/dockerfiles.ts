import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const dockerfilesModule: ModuleDef = {
  slug: "dockerfiles",
  title: L("Docker: building images", "Docker: збірка образів"),
  slides: [
    lecture("dockerfile-instructions", L("Writing a Dockerfile", "Як писати Dockerfile")),
    configPractice({
      slug: "first-dockerfile",
      title: L("Practice: Your first good Dockerfile", "Практика: перший добрий Dockerfile"),
      file: "Dockerfile",
      format: "dockerfile",
      starter: `FROM node:latest
COPY . .
RUN npm install
CMD npm start
`,
      solution: `FROM node:22-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 3000
USER node
CMD ["node", "src/server.js"]
`,
      checks: [
        ["base", "Starts from `node:22-alpine`", "Починається з `node:22-alpine`", { has: "^FROM node:22-alpine( |$)" }, { not: ":latest" }],
        ["workdir", "The working folder is `/app`", "Робоча тека — `/app`", { order: ["^WORKDIR /app/?$", "^COPY "] }],
        ["order", "Manifests are copied, then `npm ci`, then the rest of the code", "Спершу маніфести, далі `npm ci`, потім решта коду", { order: ["^COPY .*package", "^RUN .*npm ci", "^COPY (--\\S+ )*(\\.|src|\\./src)/? "] }, { not: "^COPY (--\\S+ )*\\. .*\\n(.*\\n)*RUN .*npm ci" }],
        ["ci", "Dependencies: `npm ci --omit=dev`, not `npm install`", "Залежності: `npm ci --omit=dev`, а не `npm install`", { has: "npm ci .*--omit[= ]dev" }, { not: "npm (install|i)\\b" }],
        ["expose", "Port `3000` is documented", "Порт `3000` задокументовано", { has: "^EXPOSE 3000" }],
        ["user", "Runs as `node`, set after the installation", "Працює від `node`, заданого після встановлення", { order: ["npm ci", "^USER node$"] }],
        ["cmd", "`CMD` in exec form: `node src/server.js`", "`CMD` у формі exec: `node src/server.js`", { has: '^CMD \\[ ?"node", ?"(\\./)?src/server\\.js" ?\\]$' }],
      ],
    }),
    lecture("multi-stage", L("Multi-stage builds", "Багатоетапні збірки")),
    configPractice({
      slug: "multi-stage-dotnet",
      title: L("Practice: A multi-stage .NET image", "Практика: багатоетапний образ .NET"),
      file: "Dockerfile",
      format: "dockerfile",
      starter: `FROM mcr.microsoft.com/dotnet/sdk:8.0
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /out
ENTRYPOINT ["dotnet", "/out/Shop.dll"]
`,
      solution: `FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY Shop.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /out --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /out .
USER app
ENTRYPOINT ["dotnet", "Shop.dll"]
`,
      checks: [
        ["stage", "The first stage is `dotnet/sdk:8.0 AS build`", "Перший етап — `dotnet/sdk:8.0 AS build`", { has: "^FROM mcr\\.microsoft\\.com/dotnet/sdk:8\\.0(-\\S+)? AS build$", in: "first" }],
        ["restore", "`dotnet restore` runs after copying only `Shop.csproj`", "`dotnet restore` виконується після копіювання лише `Shop.csproj`", { in: "first", order: ["^COPY .*Shop\\.csproj", "^RUN .*dotnet restore", "^COPY \\. "] }],
        ["publish", "Publishes the `Release` configuration to `/out`", "Публікує конфігурацію `Release` до `/out`", { in: "first", has: "dotnet publish(?=.*(-c|--configuration) Release)(?=.*(-o|--output) /out)" }],
        ["runtime", "The final stage is `dotnet/aspnet:8.0`, in `/app`", "Кінцевий етап — `dotnet/aspnet:8.0`, у `/app`", { in: "final", has: "^FROM mcr\\.microsoft\\.com/dotnet/aspnet:8\\.0" }, { in: "final", has: "^WORKDIR /app/?$" }],
        ["copy-from", "It copies only `/out` from `build`", "Він копіює лише `/out` з `build`", { in: "final", has: "^COPY (--chown=\\S+ )?--from=build (--chown=\\S+ )?/out/? " }, { in: "final", not: "^(COPY(?! .*--from=)|RUN dotnet)" }],
        ["user", "Runs as `app`, not root", "Працює від `app`, а не root", { in: "final", has: "^USER (app|\\$APP_UID)$" }],
        ["entrypoint", '`ENTRYPOINT ["dotnet", "Shop.dll"]`', '`ENTRYPOINT ["dotnet", "Shop.dll"]`', { in: "final", has: '^ENTRYPOINT \\[ ?"dotnet", ?"(/app/)?Shop\\.dll" ?\\]$' }],
      ],
    }),
    lecture("image-hardening", L("Small and safe images", "Малі та безпечні образи")),
    configPractice({
      slug: "harden-image",
      title: L("Practice: Pass the security review", "Практика: пройти перевірку безпеки"),
      file: "Dockerfile",
      format: "dockerfile",
      starter: `FROM python
ENV API_TOKEN=sk-live-change-me
WORKDIR /app
COPY . .
RUN apt-get update
RUN apt-get install -y curl
RUN pip install -r requirements.txt
EXPOSE 8000
CMD uvicorn main:app --host 0.0.0.0 --port 8000
`,
      solution: `FROM python:3.13-slim
WORKDIR /app

RUN apt-get update \\
    && apt-get install -y --no-install-recommends curl \\
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN useradd --create-home --uid 10001 app
USER app

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s CMD curl -fsS http://localhost:8000/health || exit 1
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
`,
      checks: [
        ["base", "The base image is pinned: `python:3.13-slim`", "Базовий образ зафіксовано: `python:3.13-slim`", { has: "^FROM python:3\\.13-slim" }],
        ["no-secret", "No token in the image", "В образі немає токена", { not: "TOKEN|sk-live" }],
        ["apt", "One `RUN`: update, install without recommended packages, clean the lists", "Один `RUN`: update, install без рекомендованих пакетів, очищення списків", { has: "^RUN apt-get update && apt-get install (?=.*--no-install-recommends).*curl.*&& rm -rf /var/lib/apt/lists/\\*" }],
        ["pip", "`pip install --no-cache-dir`", "`pip install --no-cache-dir`", { has: "pip3? install (?=.*--no-cache-dir).*requirements\\.txt" }],
        ["order", "`requirements.txt` is installed before the code is copied", "`requirements.txt` встановлюється до копіювання коду", { order: ["^COPY .*requirements\\.txt", "pip3? install", "^COPY (--\\S+ )*\\. "] }],
        ["user", "A user is created and `USER` switches to it after the installation", "Користувача створено, і `USER` перемикає на нього після встановлення", { has: "(useradd|adduser) " }, { order: ["pip3? install", "^USER (?!root|0$)"] }],
        ["health", "`HEALTHCHECK` calls `/health` with `curl -f`", "`HEALTHCHECK` викликає `/health` через `curl -f`", { has: "^HEALTHCHECK .*CMD .*curl .*-[a-zA-Z]*f.*localhost:8000/health" }],
        ["cmd", "`CMD` in exec form", "`CMD` у формі exec", { has: '^CMD \\[ ?"' }, { not: "^CMD [^\\[]" }],
      ],
    }),
    quiz("dockerfiles-quiz", L("Quiz: Building images", "Тест: збірка образів"), [
      q(
        "run-cmd",
        L("What is the difference between `RUN` and `CMD`?", "Чим відрізняються `RUN` і `CMD`?"),
        [
          L("`RUN` is for build time, `CMD` for start", "`RUN` — під час збірки, `CMD` — на старті"),
          L("`RUN` is the modern name of `CMD`", "`RUN` — сучасна назва `CMD`"),
          L("`CMD` runs as root, `RUN` doesn't", "`CMD` працює під root, а `RUN` ні"),
          L("`CMD` creates a layer with files, `RUN` doesn't", "`CMD` створює шар із файлами, а `RUN` ні"),
        ],
        "a",
        L("`RUN` executes while the image is built, `CMD` when a container starts", "`RUN` виконується під час збірки образу, `CMD` — під час старту контейнера"),
      ),
      q(
        "entrypoint",
        L(
          'An image has `ENTRYPOINT ["python","cli.py"]` and `CMD ["--help"]`. What does `docker run tool export` run?',
          'Образ має `ENTRYPOINT ["python","cli.py"]` і `CMD ["--help"]`. Що виконає `docker run tool export`?',
        ),
        [
          L("`export`", "`export`"),
          L("`python cli.py --help export`", "`python cli.py --help export`"),
          L("`python cli.py export`", "`python cli.py export`"),
          L("`python cli.py --help`", "`python cli.py --help`"),
        ],
        "c",
      ),
      q(
        "exec-form",
        L('Why is `CMD ["node","app.js"]` better than `CMD node app.js`?', 'Чому `CMD ["node","app.js"]` краще за `CMD node app.js`?'),
        [
          L("It builds faster", "Швидше збирається"),
          L("The app is PID 1 and receives SIGTERM", "Застосунок є PID 1 і отримує SIGTERM"),
          L("It supports environment variables", "Підтримує змінні середовища"),
          L("It works without Node.js", "Працює без Node.js"),
        ],
        "b",
        L("The app is PID 1 and receives SIGTERM, so it can stop gracefully", "Застосунок є PID 1 і отримує SIGTERM, тож може коректно завершитися"),
      ),
      q(
        "multi",
        L("What ends up in the image of a multi-stage build?", "Що потрапляє в образ багатоетапної збірки?"),
        [
          L("All stages, compressed", "Усі етапи у стиснутому вигляді"),
          L("The first stage", "Перший етап"),
          L("The stage named `build`", "Етап на ім'я `build`"),
          L("Only the last stage", "Лише останній етап"),
        ],
        "d",
        L("The last stage plus what it copied from others", "Останній етап плюс те, що він скопіював з інших"),
      ),
      q(
        "expose",
        L("What does `EXPOSE 3000` do?", "Що робить `EXPOSE 3000`?"),
        [
          L("Opens port 3000 on the host", "Відкриває порт 3000 на хості"),
          L("Makes the app listen on port 3000", "Змушує застосунок слухати порт 3000"),
          L("Documents the port", "Документує порт"),
          L("Adds a firewall rule", "Додає правило фаєрвола"),
        ],
        "c",
        L("Documents the port; you still need `-p` to publish it", "Документує порт; щоб опублікувати, потрібен `-p`"),
      ),
      q(
        "secrets",
        L("Which are safe ways to give a container a secret?", "Які способи передати контейнеру секрет безпечні?"),
        [
          L("`ENV PASSWORD=…` in the Dockerfile", "`ENV PASSWORD=…` у Dockerfile"),
          L("A build secret mount (`RUN --mount=type=secret`)", "Секрет збірки (`RUN --mount=type=secret`)"),
          L("`ARG TOKEN` with `--build-arg`", "`ARG TOKEN` із `--build-arg`"),
          L("Injecting it at run time from a secret store", "Передати під час запуску зі сховища секретів"),
        ],
        ["b", "d"],
      ),
      q(
        "alpine",
        L("A Python image was moved to `alpine` and some packages stopped installing. Why?", "Образ Python перевели на `alpine`, і деякі пакети перестали встановлюватися. Чому?"),
        [
          L("Alpine has no network", "В Alpine немає мережі"),
          L("Alpine has `musl`, not `glibc`", "В Alpine `musl`, а не `glibc`"),
          L("Python isn't allowed on Alpine", "Python не дозволений на Alpine"),
          L("Alpine images can't be multi-stage", "Образи Alpine не бувають багатоетапними"),
        ],
        "b",
        L("Alpine uses `musl` instead of `glibc`, so prebuilt binaries may not fit", "Alpine використовує `musl` замість `glibc`, і готові бінарники можуть не підійти"),
      ),
    ]),
  ],
};
