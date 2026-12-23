import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz, sqlPractice } from "./shared";

/** Requests for the log practice: [ip, minute, status, how many]. */
const LOG: [ip: string, minute: string, status: number, count: number][] = [
  ["198.51.100.7", "03:00", 200, 3],
  ["198.51.100.7", "03:01", 200, 4],
  ["198.51.100.7", "03:02", 404, 1],
  ["203.0.113.50", "03:00", 200, 14],
  ["203.0.113.50", "03:01", 200, 22],
  ["203.0.113.50", "03:02", 503, 6],
  ["192.0.2.33", "03:00", 401, 5],
  ["192.0.2.33", "03:01", 401, 4],
  ["192.0.2.33", "03:02", 404, 3],
  ["192.0.2.33", "03:03", 200, 1],
  ["192.0.2.90", "03:01", 404, 2],
  ["198.51.100.20", "03:00", 200, 9],
  ["198.51.100.20", "03:01", 200, 10],
];

export const networkTlsModule: ModuleDef = {
  slug: "network-security",
  title: L("DNS, TLS and server security", "DNS, TLS і безпека серверів"),
  slides: [
    lecture("dns-in-depth", L("DNS in depth", "DNS детально")),
    lecture("tls-certificates", L("TLS and certificates", "TLS і сертифікати")),
    configPractice({
      slug: "cert-manager-practice",
      title: L("Practice: Certificates that renew themselves", "Практика: сертифікати, що поновлюються самі"),
      file: "tls.yaml",
      format: "yaml",
      starter: `apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt
spec:
`,
      solution: `apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: ops@example.com
    privateKeySecretRef:
      name: letsencrypt-key
    solvers:
      - http01:
          ingress:
            ingressClassName: nginx
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: shop
  namespace: prod
spec:
  secretName: shop-tls
  dnsNames:
    - shop.example.com
    - www.shop.example.com
  issuerRef:
    name: letsencrypt
    kind: ClusterIssuer
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: prod
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - shop.example.com
        - www.shop.example.com
      secretName: shop-tls
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shop-web
                port:
                  number: 80
`,
      checks: [
        ["issuer", "ClusterIssuer `letsencrypt` with the ACME server and email", "ClusterIssuer `letsencrypt` із сервером ACME та email", { doc: "ClusterIssuer/letsencrypt", path: "spec.acme.server", eq: "https://acme-v02.api.letsencrypt.org/directory" }, { doc: "ClusterIssuer/letsencrypt", path: "spec.acme.email", eq: "ops@example.com" }],
        ["account-key", "The account key is in `letsencrypt-key`", "Ключ акаунта — у `letsencrypt-key`", { doc: "ClusterIssuer/letsencrypt", path: "spec.acme.privateKeySecretRef.name", eq: "letsencrypt-key" }],
        ["solver", "HTTP-01 through the class `nginx`", "HTTP-01 через клас `nginx`", { doc: "ClusterIssuer/letsencrypt", path: "spec.acme.solvers.http01.ingress.*", eq: "nginx" }],
        ["certificate", "Certificate `shop` in `prod`, into `shop-tls`", "Certificate `shop` у `prod`, у `shop-tls`", { doc: "Certificate/shop", path: "metadata.namespace", eq: "prod" }, { doc: "Certificate/shop", path: "spec.secretName", eq: "shop-tls" }],
        ["names", "For both names", "Для обох імен", { doc: "Certificate/shop", path: "spec.dnsNames.*", eq: "shop.example.com" }, { doc: "Certificate/shop", path: "spec.dnsNames.*", eq: "www.shop.example.com" }],
        ["issued-by", "Issued by the `ClusterIssuer`", "Видає `ClusterIssuer`", { doc: "Certificate/shop", path: "spec.issuerRef.name", eq: "letsencrypt" }, { doc: "Certificate/shop", path: "spec.issuerRef.kind", eq: "ClusterIssuer" }],
        ["ingress-tls", "The Ingress uses `shop-tls` for both names", "Ingress використовує `shop-tls` для обох імен", { doc: "Ingress/shop", path: "metadata.namespace", eq: "prod" }, { doc: "Ingress/shop", path: "spec.tls.secretName", eq: "shop-tls" }, { doc: "Ingress/shop", path: "spec.tls.hosts.*", eq: "shop.example.com" }, { doc: "Ingress/shop", path: "spec.tls.hosts.*", eq: "www.shop.example.com" }],
        ["route", "`shop.example.com` leads to `shop-web:80`", "`shop.example.com` веде до `shop-web:80`", { doc: "Ingress/shop", path: "spec.ingressClassName", eq: "nginx" }, { doc: "Ingress/shop", path: "spec.rules[host=shop.example.com].http.paths[path=/].backend.service.name", eq: "shop-web" }, { doc: "Ingress/shop", path: "spec.rules[host=shop.example.com].http.paths[path=/].backend.service.port.number", eq: 80 }],
      ],
    }),
    lecture("server-hardening", L("Securing a server", "Захист сервера")),
    configPractice({
      slug: "ansible-hardening",
      title: L("Practice: Harden every server", "Практика: захистити всі сервери"),
      file: "harden.yml",
      format: "yaml",
      starter: `- name: Harden the servers
  hosts: all
  tasks:
    - name: Security updates
      apt:
        name: unattended-upgrades
`,
      solution: `- name: Harden the servers
  hosts: all
  become: true

  tasks:
    - name: Security updates
      ansible.builtin.apt:
        name: unattended-upgrades
        state: present
        update_cache: true

    - name: SSH without passwords and root
      ansible.builtin.copy:
        dest: /etc/ssh/sshd_config.d/hardening.conf
        mode: "0600"
        validate: /usr/sbin/sshd -t -f %s
        content: |
          PermitRootLogin no
          PasswordAuthentication no
      notify: Reload ssh

    - name: SSH only from the office
      community.general.ufw:
        rule: allow
        port: "22"
        proto: tcp
        from_ip: 198.51.100.0/24

    - name: The site is open to everyone
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: ["80", "443"]

    - name: Everything else is closed
      community.general.ufw:
        state: enabled
        policy: deny

  handlers:
    - name: Reload ssh
      ansible.builtin.service:
        name: ssh
        state: reloaded
`,
      checks: [
        ["play", "For all servers, with `become`", "Для всіх серверів, з `become`", { path: "*.hosts", eq: "all" }, { path: "*.become", re: "^(true|yes)$" }],
        ["updates", "`unattended-upgrades` is installed", "Встановлено `unattended-upgrades`", { path: "*.tasks", re: "apt\":\\{[^}]*\"unattended-upgrades\"" }],
        ["sshd", "No root, no passwords over SSH", "SSH без root і без паролів", { path: "*.tasks", re: "copy\":\\{[^}]*PermitRootLogin no" }, { path: "*.tasks", re: "copy\":\\{[^}]*PasswordAuthentication no" }, { path: "*.tasks", re: "\"/etc/ssh/sshd_config\\.d/hardening\\.conf\"" }],
        ["validate", "The file is checked before it is replaced, mode `0600`", "Файл перевіряється перед заміною, режим `0600`", { path: "*.tasks", re: "\"validate\":\"(/usr/sbin/)?sshd -t -f %s\"" }, { path: "*.tasks", re: "\"mode\":\"0600\"" }],
        ["handler", "A change reloads `ssh` through a handler", "Зміна перезавантажує `ssh` через handler", { path: "*.tasks.notify.@names", eq: "Reload ssh" }, { path: "*.handlers[name=Reload ssh]", re: "\"state\":\"reloaded\"" }],
        ["ssh-office", "Port 22 only from the office", "Порт 22 лише з офісу", { path: "*.tasks", re: "ufw\":\\{(?=[^}]*\"port\":\"?22\"?)(?=[^}]*\"(from_ip|from|src)\":\"198\\.51\\.100\\.0/24\")" }],
        ["web", "Ports 80 and 443 are open", "Порти 80 і 443 відкрито", { path: "*.tasks", re: "\"?80\"?" }, { path: "*.tasks", re: "443" }],
        ["deny", "The last task turns the firewall on: deny the rest", "Останнє завдання вмикає фаєрвол: решту заборонено", { path: "*.tasks", re: "ufw\":\\{(?=[^}]*\"state\":\"enabled\")(?=[^}]*\"(policy|default)\":\"deny\")[^}]*\\}[^{}]*\\}\\]$" }],
      ],
    }),
    sqlPractice({
      slug: "access-log-sql",
      title: L("Practice: Who attacked the site?", "Практика: хто атакував сайт?"),
      setup: `CREATE TABLE access_log (
  ip text NOT NULL,
  at timestamp NOT NULL,
  status int NOT NULL
);
${LOG.map(([ip, minute, status, count]) => `INSERT INTO access_log SELECT '${ip}', '2026-03-02 ${minute}:00'::timestamp + n * interval '2 seconds', ${status} FROM generate_series(1, ${count}) AS n;`).join("\n")}
`,
      starter: `SELECT ip, count(*) AS requests
FROM access_log
GROUP BY ip
ORDER BY requests DESC;
`,
      solution: `WITH per_minute AS (
  SELECT ip, date_trunc('minute', at) AS minute, count(*) AS n
  FROM access_log
  GROUP BY ip, minute
), totals AS (
  SELECT ip, count(*) AS requests,
         100.0 * count(*) FILTER (WHERE status IN (401, 404)) / count(*) AS errors
  FROM access_log
  GROUP BY ip
), peaks AS (
  SELECT ip, max(n) AS peak_per_minute FROM per_minute GROUP BY ip
)
SELECT t.ip, t.requests, p.peak_per_minute,
       round(t.errors) AS error_pct,
       CASE WHEN p.peak_per_minute > 10 THEN 'flood' ELSE 'scan' END AS reason
FROM totals t
JOIN peaks p ON p.ip = t.ip
WHERE p.peak_per_minute > 10 OR (t.errors > 50 AND t.requests >= 5)
ORDER BY t.requests DESC;
`,
      expectedOutput: "      ip      | requests | peak_per_minute | error_pct | reason\n--------------+----------+-----------------+-----------+--------\n 203.0.113.50 |       42 |              22 |         0 | flood\n 192.0.2.33   |       13 |               5 |        92 | scan\n(2 rows)\n",
    }),
    quiz("network-security-quiz", L("Quiz: DNS, TLS and servers", "Тест: DNS, TLS і сервери"), [
      q(
        "ttl",
        L("You're moving a site to another server on Friday. What should be done with DNS in advance?", "У п'ятницю ви переносите сайт на інший сервер. Що наперед зробити з DNS?"),
        [
          L("Raise the TTL", "Збільшити TTL"),
          L("Delete the record", "Видалити запис"),
          L("Lower the TTL", "Знизити TTL"),
          L("Nothing: DNS updates instantly", "Нічого: DNS оновлюється миттєво"),
        ],
        "c",
        L("Lower the TTL and wait until the old one has passed", "Зменшити TTL і дочекатися, доки мине старий"),
      ),
      q(
        "chain",
        L("The site opens in a browser, but `curl` says `unable to get local issuer certificate`. Why?", "Сайт відкривається в браузері, але `curl` каже `unable to get local issuer certificate`. Чому?"),
        [
          L("An intermediate one is missing", "Бракує проміжного сертифіката"),
          L("The certificate has expired", "Сертифікат прострочений"),
          L("Port 443 is closed", "Порт 443 закрито"),
          L("DNS is wrong", "Неправильний DNS"),
        ],
        "a",
        L("The server doesn't send the intermediate certificate", "Сервер не надсилає проміжного сертифіката"),
      ),
      q(
        "wildcard",
        L("Which ACME challenge can issue a certificate for `*.example.com`?", "Яка перевірка ACME дає сертифікат для `*.example.com`?"),
        [L("HTTP-01", "HTTP-01"), L("DNS-01", "DNS-01"), L("SSH-01", "SSH-01"), L("Any", "Будь-яка")],
        "b",
      ),
      q(
        "mtls",
        L("How does mTLS differ from ordinary TLS?", "Чим mTLS відрізняється від звичайного TLS?"),
        [
          L("It's faster", "Швидший"),
          L("It works without certificates", "Працює без сертифікатів"),
          L("It encrypts only passwords", "Шифрує лише паролі"),
          L("Both sides show certificates", "Сертифікати показують обидва"),
        ],
        "d",
        L("Both the client and the server show certificates", "Сертифікати показують і клієнт, і сервер"),
      ),
      q(
        "nxdomain",
        L("A record was created 5 minutes ago, but your computer still answers `NXDOMAIN`; a colleague's is fine. Why?", "Запис створено 5 хвилин тому, а ваш комп'ютер досі відповідає `NXDOMAIN`; у колеги все гаразд. Чому?"),
        [
          L("The negative answer is cached", "Негативна відповідь у кеші"),
          L("The certificate is invalid", "Недійсний сертифікат"),
          L("The TTL is too short", "TTL закороткий"),
          L("Your browser is blocked", "Ваш браузер заблоковано"),
        ],
        "a",
        L("You asked before it existed, and the negative answer is cached", "Ви питали, коли його ще не було, і негативна відповідь закешована"),
      ),
      q(
        "docker-ufw",
        L("`ufw` blocks everything but 80 and 443, yet the database published with `docker run -p 5432:5432` is reachable from the internet. Why?", "`ufw` блокує все, крім 80 і 443, але база, опублікована через `docker run -p 5432:5432`, доступна з інтернету. Чому?"),
        [
          L("ufw doesn't support port 5432", "ufw не підтримує порт 5432"),
          L("The database opened the port itself", "База сама відкрила порт"),
          L("Docker bypasses ufw's rules", "Docker оминає правила ufw"),
          L("ufw works only for UDP", "ufw працює лише для UDP"),
        ],
        "c",
        L("Docker writes its own firewall rules, bypassing ufw", "Docker пише власні правила фаєрвола, в обхід ufw"),
      ),
      q(
        "ssh-rules",
        L("Which measures protect SSH?", "Які заходи захищають SSH?"),
        [
          L("Turning off password sign-in", "Вимкнення входу за паролем"),
          L("Allowing connections only from known networks", "Дозвіл з'єднань лише з відомих мереж"),
          L("One shared key for the whole team", "Один спільний ключ на всю команду"),
          L("Forbidding root sign-in", "Заборона входу під root"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "hacked",
        L("A server has been hacked. What's the right end of the story?", "Сервер зламали. Яке правильне завершення історії?"),
        [
          L("Delete the suspicious files and go on", "Видалити підозрілі файли й працювати далі"),
          L("Change the root password", "Змінити пароль root"),
          L("Build a new server and change all secrets", "Зібрати новий сервер і змінити всі секрети"),
          L("Restart it", "Перезавантажити"),
        ],
        "c",
      ),
    ]),
  ],
};

export const awsModule: ModuleDef = {
  slug: "aws-in-practice",
  title: L("AWS in practice", "AWS на практиці"),
  slides: [
    lecture("aws-building-blocks", L("The ten services you need", "Десять сервісів, які потрібні")),
    configPractice({
      slug: "iam-policy",
      title: L("Practice: A policy with least privilege", "Практика: політика з найменшими привілеями"),
      file: "policy.json",
      format: "yaml",
      starter: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "*",
      "Resource": "*"
    }
  ]
}
`,
      solution: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadAndWriteFiles",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::acme-uploads/customers/*"
    },
    {
      "Sid": "ListFiles",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::acme-uploads",
      "Condition": { "StringLike": { "s3:prefix": "customers/*" } }
    },
    {
      "Sid": "ReadSecret",
      "Effect": "Allow",
      "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:eu-central-1:123456789012:secret:shop/db-*"
    },
    {
      "Sid": "OnlyEncrypted",
      "Effect": "Deny",
      "Action": "s3:*",
      "Resource": ["arn:aws:s3:::acme-uploads", "arn:aws:s3:::acme-uploads/*"],
      "Condition": { "Bool": { "aws:SecureTransport": "false" } }
    }
  ]
}
`,
      checks: [
        ["version", "Version `2012-10-17`", "Версія `2012-10-17`", { path: "Version", eq: "2012-10-17" }],
        ["objects", "Reads and writes objects only under `customers/`", "Читає й пише об'єкти лише під `customers/`", { path: "Statement[Effect=Allow]", re: "(?=.*\"s3:GetObject\")(?=.*\"s3:PutObject\")(?=.*\"arn:aws:s3:::acme-uploads/customers/\\*\")" }],
        ["no-delete", "Nothing more with objects: no deleting", "З об'єктами більше нічого: без видалення", { path: "Statement[Effect=Allow]", not: "s3:Delete|s3:Put(?!Object\")|\"arn:aws:s3:::acme-uploads/\\*\"" }],
        ["list", "Lists the bucket itself, only `customers/*`", "Перелік самого бакета, лише `customers/*`", { path: "Statement[Effect=Allow]", re: "(?=.*\"s3:ListBucket\")(?=.*\"arn:aws:s3:::acme-uploads\")(?=.*\"StringLike\":\\{\"s3:prefix\":\\[?\"customers/\\*\")" }],
        ["secret", "Reads one secret", "Читає один секрет", { path: "Statement[Effect=Allow]", re: "(?=.*\"secretsmanager:GetSecretValue\")(?=.*\"arn:aws:secretsmanager:eu-central-1:123456789012:secret:shop/db-\\*\")" }],
        ["deny", "Forbids unencrypted connections", "Забороняє незашифровані з'єднання", { path: "Statement[Effect=Deny]", re: "(?=.*\"s3:\\*\")(?=.*\"arn:aws:s3:::acme-uploads)(?=.*\"Bool\":\\{\"aws:SecureTransport\":\"?false)" }],
        ["no-stars", "No `Allow` with a bare `*` or a whole service", "Жоден `Allow` не містить самої `*` чи цілого сервісу", { path: "Statement[Effect=Allow]", not: "\"\\*\"|\"\\w+:\\*\"" }],
      ],
    }),
    lecture("aws-containers", L("Containers in AWS: ECS and Fargate", "Контейнери в AWS: ECS і Fargate")),
    configPractice({
      slug: "terraform-aws-network",
      title: L("Practice: Three tiers of protection", "Практика: три рівні захисту"),
      file: "security-groups.tf",
      format: "hcl",
      starter: `resource "aws_security_group" "app" {
  name   = "app"
  vpc_id = var.vpc_id

  ingress {
    from_port   = 0
    to_port     = 65535
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
`,
      solution: `resource "aws_security_group" "alb" {
  name   = "alb"
  vpc_id = var.vpc_id
}

resource "aws_security_group" "app" {
  name   = "app"
  vpc_id = var.vpc_id
}

resource "aws_security_group" "db" {
  name   = "db"
  vpc_id = var.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "alb_https" {
  security_group_id = aws_security_group.alb.id
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 443
  to_port           = 443
  ip_protocol       = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "app_from_alb" {
  security_group_id            = aws_security_group.app.id
  referenced_security_group_id = aws_security_group.alb.id
  from_port                    = 3000
  to_port                      = 3000
  ip_protocol                  = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "db_from_app" {
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = aws_security_group.app.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}
`,
      checks: [
        ["groups", "Three groups in `var.vpc_id`", "Три групи в `var.vpc_id`", { in: "^resource \"aws_security_group\" \"alb\" \\{", has: "vpc_id ?= ?var\\.vpc_id" }, { in: "^resource \"aws_security_group\" \"app\" \\{", has: "vpc_id ?= ?var\\.vpc_id" }, { in: "^resource \"aws_security_group\" \"db\" \\{", has: "vpc_id ?= ?var\\.vpc_id" }],
        ["https", "`alb` accepts 443 from the internet", "`alb` приймає 443 з інтернету", { in: "^resource \"aws_vpc_security_group_ingress_rule\" \"alb_https\" \\{", has: "^security_group_id ?= ?aws_security_group\\.alb\\.id" }, { in: "\"alb_https\" \\{", has: "cidr_ipv4 ?= ?\"0\\.0\\.0\\.0/0\"" }, { in: "\"alb_https\" \\{", has: "from_port ?= ?443" }, { in: "\"alb_https\" \\{", has: "to_port ?= ?443" }],
        ["app", "`app` accepts 3000 only from `alb`", "`app` приймає 3000 лише від `alb`", { in: "^resource \"aws_vpc_security_group_ingress_rule\" \"app_from_alb\" \\{", has: "^security_group_id ?= ?aws_security_group\\.app\\.id" }, { in: "\"app_from_alb\" \\{", has: "referenced_security_group_id ?= ?aws_security_group\\.alb\\.id" }, { in: "\"app_from_alb\" \\{", has: "from_port ?= ?3000" }, { in: "\"app_from_alb\" \\{", has: "to_port ?= ?3000" }],
        ["db", "`db` accepts 5432 only from `app`", "`db` приймає 5432 лише від `app`", { in: "^resource \"aws_vpc_security_group_ingress_rule\" \"db_from_app\" \\{", has: "^security_group_id ?= ?aws_security_group\\.db\\.id" }, { in: "\"db_from_app\" \\{", has: "referenced_security_group_id ?= ?aws_security_group\\.app\\.id" }, { in: "\"db_from_app\" \\{", has: "from_port ?= ?5432" }, { in: "\"db_from_app\" \\{", has: "to_port ?= ?5432" }],
        ["tcp", "TCP in every rule", "TCP у кожному правилі", { has: "ip_protocol ?= ?\"tcp\"", times: 3 }],
        ["closed", "Nothing else is open to the internet", "Більше ніщо не відкрито в інтернет", { not: "0\\.0\\.0\\.0/0[\\s\\S]*0\\.0\\.0\\.0/0|::/0|^ingress \\{" }],
      ],
    }),
    quiz("aws-quiz", L("Quiz: AWS", "Тест: AWS"), [
      q(
        "roles",
        L("An ECS container gets `AccessDenied` when reading S3, though it starts fine. What should be fixed?", "Контейнер ECS стартує нормально, але отримує `AccessDenied` під час читання з S3. Що виправити?"),
        [L("The task role", "Task role"), L("The execution role", "Execution role"), L("The security group", "Security group"), L("The NAT gateway", "NAT gateway")],
        "a",
      ),
      q(
        "presigned",
        L("Users upload large videos. How can the load be taken off your server?", "Користувачі завантажують великі відео. Як зняти навантаження з вашого сервера?"),
        [
          L("Make the bucket public", "Зробити бакет публічним"),
          L("Use a bigger EC2", "Взяти більшу EC2"),
          L("Give out presigned URLs", "Видавати presigned URL"),
          L("Store videos in RDS", "Зберігати відео в RDS"),
        ],
        "c",
        L("Give the browser a presigned URL to upload straight to S3", "Дати браузеру presigned URL для завантаження просто в S3"),
      ),
      q(
        "fanout",
        L("An order must be handled by the warehouse, email and analytics, independently. What fits?", "Замовлення мають незалежно обробити склад, пошта й аналітика. Що підійде?"),
        [
          L("One SQS queue for all three", "Одна черга SQS на всіх трьох"),
          L("An SNS topic with three SQS queues", "Тема SNS із трьома чергами SQS"),
          L("Three calls in a row in the order's code", "Три виклики поспіль у коді замовлення"),
          L("A shared EFS folder", "Спільна тека EFS"),
        ],
        "b",
      ),
      q(
        "lambda-db",
        L("Under load, hundreds of Lambdas exhaust PostgreSQL's connections. What helps?", "Під навантаженням сотні Lambda вичерпують з'єднання PostgreSQL. Що допоможе?"),
        [L("More Lambda memory", "Більше пам'яті Lambda"), L("CloudFront", "CloudFront"), L("A bigger EBS", "Більший EBS"), L("RDS Proxy", "RDS Proxy")],
        "d",
      ),
      q(
        "sg-reference",
        L("Why should the database's security group refer to the application's group rather than to IP addresses?", "Чому security group бази має посилатися на групу застосунку, а не на IP-адреси?"),
        [
          L("Addresses change, the group doesn't", "Адреси змінюються, а група — ні"),
          L("It's faster", "Так швидше"),
          L("AWS doesn't support IP rules", "AWS не підтримує правил за IP"),
          L("It's free", "Це безкоштовно"),
        ],
        "a",
        L("Machines come and go with new addresses; the group always covers all of them", "Машини з'являються й зникають із новими адресами; група завжди охоплює всі"),
      ),
      q(
        "nat-cost",
        L("The bill for the NAT gateway is enormous: tasks in private subnets download images and files from S3. How to lower it?", "Рахунок за NAT gateway величезний: tasks у приватних підмережах завантажують образи й файли з S3. Як зменшити?"),
        [
          L("Move the tasks to public subnets with open ports", "Перенести tasks у публічні підмережі з відкритими портами"),
          L("VPC endpoints for S3 and ECR", "VPC endpoints для S3 та ECR"),
          L("Delete the images", "Видалити образи"),
          L("A bigger NAT gateway", "Більший NAT gateway"),
        ],
        "b",
      ),
      q(
        "explicit-deny",
        L("One policy allows `s3:DeleteObject`, another explicitly denies it. What happens?", "Одна політика дозволяє `s3:DeleteObject`, інша явно забороняє. Що буде?"),
        [
          L("The newer one wins", "Переможе новіша"),
          L("AWS asks an administrator", "AWS спитає адміністратора"),
          L("It's denied", "Заборонено"),
          L("It's allowed", "Дозволено"),
        ],
        "c",
        L("It's denied: an explicit Deny always wins", "Заборонено: явний Deny завжди перемагає"),
      ),
      q(
        "s3-rules",
        L("Which are good habits with S3?", "Які звички з S3 добрі?"),
        [
          L("Keep Block Public Access on", "Тримати Block Public Access увімкненим"),
          L("Turn on versioning for important data", "Увімкнути версійність для важливих даних"),
          L("Move old objects to cheaper classes with lifecycle rules", "Переносити старі об'єкти в дешевші класи правилами lifecycle"),
          L("Give every service `s3:*`", "Дати кожному сервісу `s3:*`"),
        ],
        ["a", "b", "c"],
      ),
    ]),
  ],
};
