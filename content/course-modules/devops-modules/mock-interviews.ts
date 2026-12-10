import type { ModuleDef } from "../types";
import { L, lecture, q, quiz } from "./shared";

/** Three mock interviews, one per level; the questions mix every topic of the course. */
export const mockInterviewsModule: ModuleDef = {
  slug: "mock-interviews",
  title: L("Cheat sheets and mock interviews", "Шпаргалки та пробні співбесіди"),
  slides: [
    lecture("cheat-sheet-containers", L("Cheat sheet: Docker and Kubernetes", "Шпаргалка: Docker і Kubernetes")),
    lecture("cheat-sheet-server", L("Cheat sheet: servers, networks, Git", "Шпаргалка: сервери, мережі, Git")),
    lecture("behavioral-interview", L("Questions not about technology", "Питання не про технології")),
    quiz("mock-junior", L("Quiz: Mock interview, Junior", "Тест: пробна співбесіда, Junior"), [
      q(
        "image-container",
        L("How many containers can be started from one image?", "Скільки контейнерів можна запустити з одного образу?"),
        [L("One", "Один"), L("One per user", "Один на користувача"), L("Any number", "Скільки завгодно"), L("As many as there are layers", "Стільки, скільки шарів")],
        "c",
      ),
      q(
        "lost-data",
        L("You deleted a database container and the data vanished. What was missing?", "Ви видалили контейнер бази, і дані зникли. Чого бракувало?"),
        [L("A volume", "Тому (volume)"), L("A network", "Мережі"), L("A tag", "Тегу"), L("A published port", "Опублікованого порту")],
        "a",
      ),
      q(
        "ci-purpose",
        L("What should happen first when a pull request is opened?", "Що має статися насамперед, коли відкрито pull request?"),
        [
          L("Deployment to production", "Розгортання в продакшн"),
          L("Automatic build and tests", "Автоматична збірка й тести"),
          L("Deletion of the old branch", "Видалення старої гілки"),
          L("A meeting", "Нарада"),
        ],
        "b",
      ),
      q(
        "env-secret",
        L("Where should a database password be in a project?", "Де має бути пароль бази у проєкті?"),
        [
          L("In the Dockerfile", "У Dockerfile"),
          L("In the repository, in `config.json`", "У репозиторії, у `config.json`"),
          L("In a comment for colleagues", "У коментарі для колег"),
          L("In a secret store; the application gets it at start", "У сховищі секретів; застосунок отримує його на старті"),
        ],
        "d",
      ),
      q(
        "replicas",
        L("What keeps three copies of a pod running in Kubernetes?", "Що тримає три копії пода в Kubernetes?"),
        [L("A Service", "Service"), L("A Deployment (through a ReplicaSet)", "Deployment (через ReplicaSet)"), L("An Ingress", "Ingress"), L("A ConfigMap", "ConfigMap")],
        "b",
      ),
      q(
        "http-codes",
        L("Match: which answers mean a fault on the server's side?", "Які відповіді означають проблему на боці сервера?"),
        [L("500", "500"), L("404", "404"), L("503", "503"), L("401", "401")],
        ["a", "c"],
      ),
      q(
        "permissions-script",
        L("`./deploy.sh` answers `Permission denied`. What is the simplest fix?", "`./deploy.sh` відповідає `Permission denied`. Як найпростіше виправити?"),
        [L("`chmod 777 /`", "`chmod 777 /`"), L("`sudo rm deploy.sh`", "`sudo rm deploy.sh`"), L("`chmod u+x deploy.sh`", "`chmod u+x deploy.sh`"), L("Restart the server", "Перезавантажити сервер")],
        "c",
      ),
      q(
        "rollback-why",
        L("Why are small, frequent releases safer than big, rare ones?", "Чому малі часті релізи безпечніші за великі рідкісні?"),
        [
          L("The cause of a failure is easier to find and roll back", "Причину збою легше знайти й відкотити"),
          L("They need no tests", "Їм не потрібні тести"),
          L("Users don't notice them", "Користувачі їх не помічають"),
          L("They take less disk space", "Вони займають менше місця"),
        ],
        "a",
      ),
      q(
        "logs-first",
        L("A container stops right after starting. What's the first command?", "Контейнер зупиняється одразу після старту. Яка перша команда?"),
        [L("`docker system prune`", "`docker system prune`"), L("`docker pull`", "`docker pull`"), L("`docker network ls`", "`docker network ls`"), L("`docker logs <name>`", "`docker logs <ім'я>`")],
        "d",
      ),
      q(
        "iac-why",
        L("What does infrastructure as code give?", "Що дає інфраструктура як код?"),
        [
          L("Changes can be reviewed", "Зміни можна рецензувати"),
          L("An environment can be reproduced", "Середовище можна відтворити"),
          L("The cloud becomes free", "Хмара стає безкоштовною"),
          L("History: who changed what and when", "Історію: хто, що й коли змінив"),
        ],
        ["a", "b", "d"],
      ),
    ]),
    quiz("mock-middle", L("Quiz: Mock interview, Middle", "Тест: пробна співбесіда, Middle"), [
      q(
        "zero-downtime",
        L("What is needed for releases without downtime in Kubernetes?", "Що потрібно для релізів без простою в Kubernetes?"),
        [
          L("At least two replicas and an honest readiness probe", "Щонайменше дві репліки й чесна readiness-проба"),
          L("Handling of SIGTERM", "Обробка SIGTERM"),
          L("Migrations compatible with the previous version", "Міграції, сумісні з попередньою версією"),
          L("The tag `latest`", "Тег `latest`"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "oom",
        L("Pods are regularly `OOMKilled`, memory grows evenly for days. What's the right course?", "Поди регулярно `OOMKilled`, пам'ять рівномірно росте днями. Що правильно робити?"),
        [
          L("Remove the memory limit", "Прибрати ліміт пам'яті"),
          L("Look for a leak with a profiler; raise the limit only as a temporary measure", "Шукати витік профілювальником; ліміт піднімати лише тимчасово"),
          L("Add a liveness probe", "Додати liveness-пробу"),
          L("Restart the cluster every night", "Щоночі перезапускати кластер"),
        ],
        "b",
      ),
      q(
        "tf-drift",
        L("`terraform plan` wants to change something nobody touched in the code. What's the most likely reason?", "`terraform plan` хоче змінити те, чого в коді ніхто не чіпав. Найімовірніша причина?"),
        [
          L("A syntax error", "Синтаксична помилка"),
          L("The provider isn't installed", "Провайдер не встановлено"),
          L("Somebody changed the resource by hand (drift)", "Хтось змінив ресурс руками (drift)"),
          L("The state is locked", "Стан заблоковано"),
        ],
        "c",
      ),
      q(
        "pipeline-secret",
        L("A pipeline must deploy to AWS. What's the safest way to give it access?", "Конвеєр має розгортати в AWS. Як найбезпечніше дати доступ?"),
        [
          L("OIDC and a role limited to this repository and branch", "OIDC і роль, обмежена цим репозиторієм і гілкою"),
          L("An administrator's key in secrets", "Ключ адміністратора в секретах"),
          L("A key in the repository, encrypted with base64", "Ключ у репозиторії, закодований base64"),
          L("A developer's password", "Пароль розробника"),
        ],
        "a",
      ),
      q(
        "network-policy",
        L("After a policy `deny-all` for incoming traffic, the Service stopped answering. Why, and what to do?", "Після політики `deny-all` для вхідного трафіку Service перестав відповідати. Чому і що робити?"),
        [
          L("The Service was deleted; create it again", "Service видалено; створити знову"),
          L("DNS broke; restart CoreDNS", "Зламався DNS; перезапустити CoreDNS"),
          L("The pods lack memory", "Подам бракує пам'яті"),
          L("Traffic to the pods is forbidden; add a policy allowing the necessary callers", "Трафік до подів заборонено; додати політику, що дозволяє потрібних клієнтів"),
        ],
        "d",
      ),
      q(
        "slow-build",
        L("Any change in the code makes `npm ci` run again in the Docker build. What's wrong?", "Будь-яка зміна коду змушує `npm ci` виконуватися знову під час збірки Docker. Що не так?"),
        [
          L("npm is slow", "npm повільний"),
          L("`COPY . .` stands before `npm ci`", "`COPY . .` стоїть перед `npm ci`"),
          L("There's no `EXPOSE`", "Немає `EXPOSE`"),
          L("The image is too small", "Образ замалий"),
        ],
        "b",
      ),
      q(
        "p95-alert",
        L("Which alert is better for a web shop?", "Яке сповіщення краще для інтернет-магазину?"),
        [
          L("CPU of any pod above 70 %", "CPU будь-якого пода понад 70 %"),
          L("Any pod restarted", "Будь-який под перезапустився"),
          L("More than 2 % of checkouts failed over 10 minutes", "Понад 2 % оформлень невдалі протягом 10 хвилин"),
          L("More than 1,000 log lines a minute", "Понад 1 000 рядків логу за хвилину"),
        ],
        "c",
      ),
      q(
        "gitops-rollback",
        L("In a GitOps team a release went wrong. How do you roll back?", "У команді з GitOps реліз невдалий. Як відкотитися?"),
        [
          L("`git revert` in the manifests' repository", "`git revert` у репозиторії маніфестів"),
          L("`kubectl edit` in production", "`kubectl edit` у продакшні"),
          L("Delete the cluster", "Видалити кластер"),
          L("Turn Argo CD off", "Вимкнути Argo CD"),
        ],
        "a",
      ),
      q(
        "statefulset-db",
        L("Why isn't a StatefulSet enough for a reliable database?", "Чому самого StatefulSet замало для надійної бази?"),
        [
          L("It has no disks", "У нього немає дисків"),
          L("It can't have a password", "Він не може мати пароля"),
          L("It can't be stopped", "Його не можна зупинити"),
          L("It sets up neither replication, nor failover, nor backups", "Він не налаштовує ні реплікації, ні перемикання, ні копій"),
        ],
        "d",
      ),
      q(
        "migration-order",
        L("A column must be deleted. The code that uses it is being released today. When should the column go?", "Треба видалити стовпець. Код, який від нього відмовляється, випускають сьогодні. Коли видаляти стовпець?"),
        [
          L("Before today's release", "Перед сьогоднішнім релізом"),
          L("In a later release, when no version uses it", "У пізнішому релізі, коли його не використовує жодна версія"),
          L("At the same second as the code", "У ту саму секунду, що й код"),
          L("Never", "Ніколи"),
        ],
        "b",
      ),
    ]),
    quiz("mock-senior", L("Quiz: Mock interview, Senior", "Тест: пробна співбесіда, Senior"), [
      q(
        "k8s-choice",
        L("A company of eight with two services asks you to introduce Kubernetes. What do you answer?", "Компанія з восьми людей із двома сервісами просить упровадити Kubernetes. Що відповісте?"),
        [
          L("I'll start tomorrow", "Почну завтра"),
          L("Kubernetes is always the best choice", "Kubernetes — завжди найкращий вибір"),
          L("I'll ask which problem we're solving; a managed container service is probably enough", "Спитаю, яку проблему розв'язуємо; мабуть, досить керованого сервісу контейнерів"),
          L("Kubernetes is never needed", "Kubernetes ніколи не потрібен"),
        ],
        "c",
      ),
      q(
        "error-budget-spent",
        L("The team has spent its error budget for the month, and business demands a new feature. What does SRE practice say?", "Команда витратила місячний бюджет помилок, а бізнес вимагає нову функцію. Що каже практика SRE?"),
        [
          L("Focus on reliability until the budget recovers; the rule was agreed with business beforehand", "Зосередитися на надійності, доки бюджет не відновиться; про це правило з бізнесом домовилися наперед"),
          L("Change the SLO to 90 %", "Змінити SLO на 90 %"),
          L("Release without telling anybody", "Випустити, нікому не сказавши"),
          L("Turn off monitoring", "Вимкнути моніторинг"),
        ],
        "a",
      ),
      q(
        "chain-availability",
        L("A request passes through four services in turn, each 99.9 % available. What is the availability of the whole?", "Запит послідовно проходить чотири сервіси, кожен доступний на 99,9 %. Яка доступність загалом?"),
        [L("99.9 %", "99,9 %"), L("about 99.6 %", "близько 99,6 %"), L("99.99 %", "99,99 %"), L("about 96 %", "близько 96 %")],
        "b",
      ),
      q(
        "retry-storm",
        L("A service slowed down for a minute, and then couldn't recover for half an hour, though the cause was gone. What probably happened?", "Сервіс на хвилину сповільнився, а потім пів години не міг оговтатися, хоча причина зникла. Що, ймовірно, сталося?"),
        [
          L("The disk ran out", "Закінчився диск"),
          L("The certificate expired", "Прострочився сертифікат"),
          L("Someone switched it off", "Хтось його вимкнув"),
          L("A storm of retries from clients kept overloading it", "Шквал повторів від клієнтів не давав йому піднятися"),
        ],
        "d",
      ),
      q(
        "storm-cure",
        L("Which measures protect from that?", "Які заходи від цього захищають?"),
        [
          L("Growing pauses with jitter between retries", "Паузи, що зростають, із jitter між повторами"),
          L("A circuit breaker", "Circuit breaker"),
          L("Load shedding: refusing part of the requests", "Відкидання частини запитів (load shedding)"),
          L("Retrying ten times at once", "Десять повторів одразу"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "postmortem-cause",
        L("Which entry in a postmortem is the best root cause?", "Який запис у постмортемі найкраще описує першопричину?"),
        [
          L("“Ivan ran the wrong command”", "«Іван виконав не ту команду»"),
          L("“Lack of attention”", "«Неуважність»"),
          L("“The script deletes production data without confirmation, and dev and prod look alike in the terminal”", "«Скрипт видаляє продакшн-дані без підтвердження, а dev і prod у терміналі однакові»"),
          L("“Bad luck”", "«Не пощастило»"),
        ],
        "c",
      ),
      q(
        "cost",
        L("The cloud bill has doubled in a month. What's the first step?", "Рахунок за хмару за місяць подвоївся. Який перший крок?"),
        [
          L("Break the cost down by service, tag and day, and find what exactly grew", "Розкласти витрати за сервісами, тегами й днями та знайти, що саме виросло"),
          L("Move to another cloud", "Перейти в іншу хмару"),
          L("Halve all machines", "Удвічі зменшити всі машини"),
          L("Buy a three-year commitment", "Купити зобов'язання на три роки"),
        ],
        "a",
      ),
      q(
        "monolith",
        L("Management has read about microservices and wants to split up a monolith that works well and is maintained by one team. Your advice?", "Керівництво прочитало про мікросервіси й хоче розділити моноліт, який добре працює і який веде одна команда. Ваша порада?"),
        [
          L("Split it into forty services at once", "Одразу розділити на сорок сервісів"),
          L("Keep the monolith, improve its pipeline and modularity; extract a service only for a real reason", "Залишити моноліт, поліпшити конвеєр і модульність; виділяти сервіс лише з вагомої причини"),
          L("Rewrite it in another language", "Переписати іншою мовою"),
          L("Resign", "Звільнитися"),
        ],
        "b",
      ),
      q(
        "multi-region",
        L("What is the hardest part of working from two regions at once (active/active)?", "Що найважче в роботі з двох регіонів одночасно (active/active)?"),
        [
          L("Buying a second domain", "Купити другий домен"),
          L("Copying images", "Скопіювати образи"),
          L("Writing Terraform", "Написати Terraform"),
          L("Consistency of data that is written in both places", "Узгодженість даних, які пишуться в обох місцях"),
        ],
        "d",
      ),
      q(
        "adoption",
        L("You built a deployment platform, but teams keep using their own scripts. What do you do?", "Ви збудували платформу розгортання, а команди далі користуються власними скриптами. Що робите?"),
        [
          L("Forbid the scripts", "Забороняю скрипти"),
          L("Talk to the teams, find what's inconvenient and improve it; treat them as customers", "Говорю з командами, шукаю, що незручно, і поліпшую; ставлюся до них як до клієнтів"),
          L("Complain to management", "Скаржуся керівництву"),
          L("Write more documentation and wait", "Пишу ще документацію й чекаю"),
        ],
        "b",
      ),
    ]),
  ],
};
