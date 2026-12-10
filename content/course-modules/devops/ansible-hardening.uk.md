Перетворіть перші пів години життя сервера на playbook Ansible `harden.yml` для групи `all`, з правами адміністратора:

1. Встановлено пакет **`unattended-upgrades`** (модуль `apt`).
2. Файл **`/etc/ssh/sshd_config.d/hardening.conf`** створено модулем `copy` (`content`), режим `"0600"`, він містить рядки `PermitRootLogin no` і `PasswordAuthentication no`. Перш ніж замінити файл, Ansible має його **перевірити**: `validate: /usr/sbin/sshd -t -f %s`.
3. Зміна цього файлу сповіщає handler **`Reload ssh`**, який перезавантажує сервіс `ssh`.
4. Фаєрвол (модуль `community.general.ufw` або `ufw`): дозволити порт `22` **лише з** `198.51.100.0/24`.
5. Дозволити всім порти `80` і `443` (вітається `loop`).
6. Останнє завдання вмикає фаєрвол із політикою `deny` для вхідного трафіку (`state: enabled`, `policy: deny`).
