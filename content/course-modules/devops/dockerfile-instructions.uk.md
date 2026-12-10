**Dockerfile** — це текстовий рецепт: кожна інструкція є одним кроком збірки образу.

```dockerfile
FROM node:22-alpine              # базовий образ
WORKDIR /app                     # робоча тека (створиться, якщо нема)
COPY package*.json ./            # спершу маніфест, заради кешу
RUN npm ci --omit=dev            # виконується під час ЗБІРКИ
COPY . .                         # потім код
ENV NODE_ENV=production          # змінна середовища
EXPOSE 3000                      # документація: порт застосунку
USER node                        # не працювати під root
CMD ["node", "server.js"]        # виконується під час СТАРТУ контейнера
```

## Інструкції

| Інструкція | Що робить |
| --- | --- |
| `FROM` | базовий образ; завжди перша (перед нею може бути лише `ARG`) |
| `WORKDIR` | задає теку для всього нижче |
| `COPY` | копіює файли з контексту збірки |
| `RUN` | виконує команду під час збірки й зберігає шар |
| `ENV` | змінна під час збірки **і** в контейнері |
| `ARG` | змінна лише для збірки |
| `EXPOSE` | документує порт, нічого не публікує |
| `USER` | користувач для наступних кроків і контейнера |
| `ENTRYPOINT`, `CMD` | що запускається |
| `HEALTHCHECK` | як Docker перевіряє, що застосунок живий |

## COPY чи ADD?

Беріть `COPY`. `ADD` ще й розпаковує архіви та завантажує URL, і ця магія дивує людей.

## CMD чи ENTRYPOINT?

- `CMD` — типова команда, яку легко замінити: `docker run image інша-команда`.
- `ENTRYPOINT` — постійна команда, а `CMD` стає її типовими **аргументами**.

```dockerfile
ENTRYPOINT ["python", "cli.py"]
CMD ["--help"]
```

`docker run tool` виконає `python cli.py --help`; `docker run tool export` — `python cli.py export`.

## Форма exec і форма shell

```dockerfile
CMD ["node", "server.js"]   # exec: PID 1 — це node
CMD node server.js          # shell: /bin/sh -c "node server.js"
```

У формі shell PID 1 — це `sh`, який зазвичай не передає SIGTERM далі. Застосунок не чує «зупинись, будь ласка», і за 10 секунд його вбивають. **Завжди використовуйте форму exec** (JSON, подвійні лапки). З тієї ж причини пишіть `CMD ["node", "server.js"]`, а не `npm start`.

## ARG — не для секретів

Значення `ARG` і `ENV` видно в `docker history` та `docker inspect`. Для секретів збірки є secret mount, який не лишає слідів у шарах:

```dockerfile
RUN --mount=type=secret,id=npm_token \
    NPM_TOKEN=$(cat /run/secrets/npm_token) npm ci
```
