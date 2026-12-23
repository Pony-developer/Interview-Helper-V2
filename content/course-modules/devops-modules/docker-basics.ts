import type { ModuleDef } from "../types";
import { dockerRunScript } from "./extra-practices";
import { L, lecture, q, quiz } from "./shared";

export const dockerBasicsModule: ModuleDef = {
  slug: "docker-basics",
  title: L("Docker: containers and images", "Docker: контейнери та образи"),
  slides: [
    lecture("containers-intro", L("Containers and virtual machines", "Контейнери та віртуальні машини")),
    lecture("docker-cli", L("Everyday Docker commands", "Щоденні команди Docker")),
    lecture("images-layers", L("Images, layers and the build cache", "Образи, шари та кеш збірки")),
    lecture("volumes-networks", L("Volumes and networks", "Томи та мережі")),
    dockerRunScript,
    quiz("docker-basics-quiz", L("Quiz: Docker basics", "Тест: основи Docker"), [
      q(
        "vm",
        L("What is the main difference between a container and a virtual machine?", "Яка головна відмінність контейнера від віртуальної машини?"),
        [
          L("A container has its own kernel", "Контейнер має власне ядро"),
          L("Containers run only on Windows", "Контейнери працюють лише на Windows"),
          L("Containers share the host's kernel", "Контейнери ділять ядро хоста"),
          L("A VM starts faster", "VM стартує швидше"),
        ],
        "c",
        L("Containers share the host's kernel, a VM runs a whole operating system", "Контейнери ділять ядро хоста, а VM запускає цілу операційну систему"),
      ),
      q(
        "kernel",
        L("Which Linux kernel features make containers possible?", "Які можливості ядра Linux роблять контейнери можливими?"),
        [
          L("Namespaces: what a process can see", "Namespaces: що процес бачить"),
          L("cgroups: how much CPU and memory it can use", "cgroups: скільки процесора й пам'яті він може використати"),
          L("systemd units", "Юніти systemd"),
          L("A hypervisor", "Гіпервізор"),
        ],
        ["a", "b"],
      ),
      q(
        "ports",
        L("`docker run -p 8080:3000 api`. Which URL opens the app from your laptop?", "`docker run -p 8080:3000 api`. За яким URL відкрити застосунок з ноутбука?"),
        [
          L("`http://localhost:3000`", "`http://localhost:3000`"),
          L("`http://localhost:8080`", "`http://localhost:8080`"),
          L("`http://api:3000`", "`http://api:3000`"),
          L("`http://api:8080`", "`http://api:8080`"),
        ],
        "b",
      ),
      q(
        "exit-137",
        L("A container keeps stopping with exit code 137. The most likely reason?", "Контейнер постійно зупиняється з кодом 137. Найімовірніша причина?"),
        [
          L("The command isn't found", "Команду не знайдено"),
          L("The port is taken", "Порт зайнятий"),
          L("It finished its work normally", "Він нормально завершив роботу"),
          L("It exceeded its memory limit", "Перевищив ліміт пам'яті"),
        ],
        "d",
        L("It was killed with SIGKILL, probably for exceeding its memory limit", "Його вбив SIGKILL, імовірно через перевищення ліміту пам'яті"),
      ),
      q(
        "cache",
        L("Why copy `package.json` and install dependencies *before* copying the rest of the source?", "Навіщо копіювати `package.json` і встановлювати залежності *до* копіювання решти коду?"),
        [
          L("To keep the dependency layer cached", "Щоб шар залежностей лишався в кеші"),
          L("Otherwise npm can't find the manifest", "Інакше npm не знайде маніфест"),
          L("It makes the container start faster", "Так контейнер стартує швидше"),
          L("Docker requires this order", "Docker вимагає такого порядку"),
        ],
        "a",
        L("So that a code change doesn't invalidate the cached dependency layer", "Щоб зміна коду не скидала кешований шар із залежностями"),
      ),
      q(
        "secret-layer",
        L(
          "A Dockerfile runs `COPY key.pem .`, uses it, then `RUN rm key.pem`. Is the key safe?",
          "Dockerfile виконує `COPY key.pem .`, використовує ключ, а потім `RUN rm key.pem`. Чи ключ у безпеці?",
        ),
        [
          L("Yes, the file is deleted", "Так, файл видалено"),
          L("Yes, if the image is private", "Так, якщо образ приватний"),
          L("No, an earlier layer keeps it", "Ні, він лишився в попередньому шарі"),
          L("No, because `rm` doesn't work in Docker", "Ні, бо `rm` не працює в Docker"),
        ],
        "c",
        L("No, it can still be extracted from the earlier layer", "Ні, його можна дістати з попереднього шару"),
      ),
      q(
        "localhost",
        L(
          "The API container connects to `localhost:5432`, the database runs in another container. The connection is refused. The fix?",
          "Контейнер API з'єднується з `localhost:5432`, база працює в іншому контейнері. З'єднання відхилено. Як виправити?",
        ),
        [
          L("Publish the database port with `-p`", "Опублікувати порт бази через `-p`"),
          L("Join one network and use its name", "Одна мережа й звернення за іменем"),
          L("Install PostgreSQL in the API image", "Встановити PostgreSQL в образ API"),
          L("Use `--restart always`", "Використати `--restart always`"),
        ],
        "b",
        L("Put both on one user-defined network and connect to the database by container name", "Помістити обидва в одну власну мережу й звертатися до бази за іменем контейнера"),
      ),
      q(
        "volume",
        L("You remove a PostgreSQL container that used a named volume. What happens to the data?", "Ви видаляєте контейнер PostgreSQL з іменованим томом. Що станеться з даними?"),
        [
          L("It is deleted with the container", "Видаляться разом із контейнером"),
          L("It moves into the image", "Перейдуть в образ"),
          L("It is kept for 24 hours", "Зберігатимуться 24 години"),
          L("It stays in the volume", "Залишаться в томі"),
        ],
        "d",
        L("It stays in the volume; a new container can use it", "Залишаться в томі; їх використає новий контейнер"),
      ),
    ]),
  ],
};
