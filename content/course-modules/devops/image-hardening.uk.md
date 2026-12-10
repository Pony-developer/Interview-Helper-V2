Контейнер ізольований, але не фортеця: він ділить ядро з хостом. Кілька простих звичок прибирають більшість ризиків.

## Перелік

1. **Фіксуйте базовий образ**: `python:3.13-slim`, а краще з дайджестом. Ніколи `latest`.
2. **Беріть малу базу**: менше пакетів — менше вразливостей.
3. **Не працюйте під root.** Типово процес у контейнері — root. Якщо зловмисник вирветься назовні, він буде root і там.
4. **Жодних секретів в образі**: ні в `ENV`, ні в `ARG`, ні у видаленому файлі.
5. **Копіюйте лише потрібне**: `.dockerignore`, multi-stage.
6. **Скануйте** образ у CI й регулярно перезбирайте, щоб отримувати виправлення безпеки.
7. **Додайте перевірку здоров'я**, щоб платформа помітила завислий застосунок.

## Непривілейований користувач

```dockerfile
FROM python:3.13-slim
RUN useradd --create-home --uid 10001 app
WORKDIR /home/app
COPY --chown=app:app . .
USER app
```

Два наслідки: такий процес у багатьох середовищах не може слухати порти нижче 1024 (беріть 8080) і не може писати в теки, що належать root.

## Перевірка здоров'я

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -fsS http://localhost:8080/health || exit 1
```

Тоді `docker ps` показує `healthy` або `unhealthy`. Kubernetes цю інструкцію ігнорує: у нього власні проби.

## Запуск із меншими правами

```bash
docker run --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges \
  -m 256m --cpus 0.5 --user 10001 shop/api:1.4
```

- `--read-only`: зловмисник не змінить файли.
- `--cap-drop ALL`: забирає можливості Linux, не потрібні застосунку.
- `-m`, `--cpus`: один контейнер не заморить решту.

Уникайте `--privileged` і монтування `/var/run/docker.sock`: кожне з них — це фактично root на хості.

## Сканування

```bash
docker scout cves shop/api:1.4
trivy image --severity HIGH,CRITICAL --exit-code 1 shop/api:1.4
hadolint Dockerfile                  # лінтер для Dockerfile
```

З `--exit-code 1` конвеєр падає, якщо знайдено серйозні вразливості.
