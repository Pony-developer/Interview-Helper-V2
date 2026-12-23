import type { ModuleDef } from "../types";
import { systemdUnit } from "./extra-practices";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const linuxModule: ModuleDef = {
  slug: "linux-shell-networking",
  title: L("Linux, shell and networking", "Linux, shell і мережі"),
  slides: [
    lecture("linux-essentials", L("Linux essentials", "Основи Linux")),
    lecture("bash-scripting", L("Shell scripts that don't break", "Shell-скрипти, які не ламаються")),
    configPractice({
      slug: "deploy-script",
      title: L("Practice: A safe deployment script", "Практика: безпечний скрипт розгортання"),
      file: "deploy.sh",
      format: "shell",
      starter: `#!/usr/bin/env bash

VERSION=$1
cd /tmp/deploy
curl https://downloads.example.com/shop-$VERSION.tar.gz -o shop.tar.gz
mkdir /srv/shop/$VERSION
tar -xzf shop.tar.gz -C /srv/shop/$VERSION
ln -s /srv/shop/$VERSION /srv/shop/current
systemctl restart shop
rm -rf /tmp/deploy/$TEMP
echo "Deployed!"
`,
      solution: `#!/usr/bin/env bash
set -euo pipefail

VERSION="\${1:?usage: deploy.sh <version>}"
PORT="\${PORT:-8080}"
RELEASE="/srv/shop/$VERSION"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

curl -fsSL "https://downloads.example.com/shop-$VERSION.tar.gz" -o "$TMP/shop.tar.gz"
mkdir -p "$RELEASE"
tar -xzf "$TMP/shop.tar.gz" -C "$RELEASE"
ln -sfn "$RELEASE" /srv/shop/current
systemctl restart shop

for attempt in 1 2 3 4 5; do
  if curl -fsS "http://localhost:$PORT/health"; then
    echo "Deployed $VERSION"
    exit 0
  fi
  sleep 3
done
echo "The shop is not healthy" >&2
exit 1
`,
      checks: [
        ["strict", "Strict mode: `set -euo pipefail`", "Суворий режим: `set -euo pipefail`", { has: "^set -(euo pipefail|eu -o pipefail|e.*u.*pipefail)" }],
        ["version", "`VERSION` is a required argument (`${1:?…}`)", "`VERSION` — обов'язковий аргумент (`${1:?…}`)", { has: '^(readonly |export )?VERSION="?\\$\\{1:\\?' }],
        ["port", "`PORT` defaults to `8080`", "`PORT` типово `8080`", { has: "\\$\\{PORT:-8080\\}" }],
        ["temp", "A temporary folder from `mktemp -d`, removed by `trap … EXIT`", "Тимчасова тека від `mktemp -d`, яку видаляє `trap … EXIT`", { has: "mktemp -d" }, { has: "^trap .*rm -rf.* EXIT" }],
        ["quotes", "No unquoted variables in `curl`, `tar`, `mkdir`, `ln` and `rm`", "Немає змінних без лапок у `curl`, `tar`, `mkdir`, `ln` і `rm`", { not: '^(?:if |while |until )?!? ?(?:curl|tar|mkdir|ln|rm) (?:[^"\'\\n$]|"[^"\\n]*"|\'[^\'\\n]*\')*\\$' }, { has: "^(curl|tar|mkdir|ln|rm) .*\"[^\"]*\\$", times: 3 }],
        ["curl-fail", "Every `curl` fails on HTTP errors (`-f`)", "Кожен `curl` падає на HTTP-помилках (`-f`)", { not: "\\bcurl(?![^|;&\\n]*\\s(?:-[a-zA-Z]*f|--fail))" }],
        ["idempotent", "`mkdir -p` and `ln -sfn` (safe to run twice)", "`mkdir -p` і `ln -sfn` (можна запускати двічі)", { has: "mkdir (-\\S+ )*-[a-z]*p" }, { has: "ln (-sfn|-snf|-nsf|-nfs|-fsn|-fns|-s -f -n)" }],
        ["health", "A loop checks `/health` and the script ends with `exit 1` if it never answers", "Цикл перевіряє `/health`, і без відповіді скрипт завершується `exit 1`", { order: ["systemctl restart", "^(for|while|until) ", "/health|done"] }, { has: "localhost:\\$\\{?PORT\\}?/health" }, { has: "exit 1" }],
      ],
    }),
    systemdUnit,
    lecture("networking-basics", L("Networking for debugging", "Мережі для діагностики")),
    quiz("linux-quiz", L("Quiz: Linux, shell and networking", "Тест: Linux, shell і мережі"), [
      q(
        "chmod",
        L("What does `chmod 640 app.conf` allow?", "Що дозволяє `chmod 640 app.conf`?"),
        [
          L("Everyone may read it", "Усі можуть читати"),
          L("The group may only read it", "Група може лише читати"),
          L("The owner may execute it", "Власник може виконувати"),
          L("The group may write it", "Група може писати"),
        ],
        "b",
        L("The owner reads and writes, the group reads, others get nothing", "Власник читає й пише, група читає, інші не мають доступу"),
      ),
      q(
        "refused",
        L("`nc -vz db 5432` answers *connection refused* at once. What does it tell you?", "`nc -vz db 5432` одразу відповідає *connection refused*. Що це означає?"),
        [
          L("DNS can't resolve `db`", "DNS не знає імені `db`"),
          L("A firewall silently drops the packets", "Фаєрвол мовчки відкидає пакети"),
          L("Nothing listens on that port", "На цьому порту ніхто не слухає"),
          L("The password is wrong", "Неправильний пароль"),
        ],
        "c",
        L("The host is reachable, but nothing listens on that port", "Хост досяжний, але цей порт ніхто не слухає"),
      ),
      q(
        "pipefail",
        L(
          "A CI step runs `npm test | tee test.log`. Tests fail but the step is green. Why?",
          "Крок CI виконує `npm test | tee test.log`. Тести падають, а крок зелений. Чому?",
        ),
        [
          L("`tee` hides the output", "`tee` ховає вивід"),
          L("`npm test` always returns 0", "`npm test` завжди повертає 0"),
          L("Logs are written too late", "Логи пишуться запізно"),
          L("The exit code is `tee`'s", "Код завершення — від `tee`"),
        ],
        "d",
        L("Without `pipefail`, a pipeline's exit code is the last command's, and `tee` succeeded", "Без `pipefail` код конвеєра — це код останньої команди, а `tee` завершився успішно"),
      ),
      q(
        "sigterm",
        L("How should a service react to SIGTERM?", "Як сервіс має реагувати на SIGTERM?"),
        [
          L("Finish current requests and exit", "Завершити поточні запити й вийти"),
          L("Ignore it and wait for SIGKILL", "Ігнорувати й чекати SIGKILL"),
          L("Restart itself", "Перезапустити себе"),
          L("Exit at once, dropping connections", "Вийти негайно, обірвавши з'єднання"),
        ],
        "a",
        L("Stop taking new requests, finish current ones and exit", "Не приймати нових запитів, завершити поточні й вийти"),
      ),
      q(
        "disk",
        L("A server misbehaves after weeks of uptime. Which commands check for a full disk and what fills it?", "Сервер поводиться дивно після тижнів роботи. Які команди перевірять, чи повний диск і чим він заповнений?"),
        [
          L("`df -h`", "`df -h`"),
          L("`ps aux`", "`ps aux`"),
          L("`du -sh /var/*`", "`du -sh /var/*`"),
          L("`chmod -R 777 /var`", "`chmod -R 777 /var`"),
        ],
        ["a", "c"],
      ),
      q(
        "504",
        L("The load balancer returns 504 while the app process is running. What do you suspect first?", "Балансувальник повертає 504, а процес застосунку працює. Що підозрюємо насамперед?"),
        [
          L("The certificate has expired", "Сертифікат прострочений"),
          L("The app answers too slowly", "Застосунок відповідає надто повільно"),
          L("DNS points to the wrong address", "DNS вказує на хибну адресу"),
          L("The URL doesn't exist", "Такого URL немає"),
        ],
        "b",
        L("The app is too slow, for example waiting for the database", "Застосунок надто повільний, наприклад чекає на базу"),
      ),
      q(
        "idempotent",
        L("Which command is idempotent?", "Яка команда ідемпотентна?"),
        [
          L("`echo 'x=1' >> app.conf`", "`echo 'x=1' >> app.conf`"),
          L("`mkdir /opt/app`", "`mkdir /opt/app`"),
          L("`ln -sfn /opt/v2 /opt/current`", "`ln -sfn /opt/v2 /opt/current`"),
          L("`useradd deploy`", "`useradd deploy`"),
        ],
        "c",
        L("`ln -sfn /opt/app/v2 /opt/app/current`", "`ln -sfn /opt/app/v2 /opt/app/current`"),
      ),
    ]),
  ],
};
