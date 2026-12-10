Перепишіть цей shell-скрипт як playbook Ansible для групи `web`:

```bash
sudo apt-get update && sudo apt-get install -y nginx
sudo cp nginx.conf /etc/nginx/nginx.conf
sudo systemctl enable --now nginx
sudo systemctl reload nginx
```

1. Play призначено для хостів `web`, і він працює з правами адміністратора (`become`).
2. Встановіть `nginx` модулем `apt` (`state: present`).
3. Покладіть шаблон `nginx.conf.j2` у `/etc/nginx/nginx.conf` модулем `template`.
4. Модуль `service` стежить, щоб nginx був **запущений** (started) і **стартував із системою** (enabled).
5. nginx перезавантажується (`state: reloaded`) у **handler** на ім'я `Reload nginx` і лише коли конфігурація змінилася (`notify`).
6. Не використовуйте `shell` чи `command`.

Назви модулів можна писати коротко (`apt`) або повністю (`ansible.builtin.apt`).
