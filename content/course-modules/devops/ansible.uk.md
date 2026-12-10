**Ansible** налаштовує машини через SSH. На них не треба нічого встановлювати, крім Python: агентів немає.

## Inventory: які машини

```ini
[web]
web1.example.com
web2.example.com

[db]
db1.example.com ansible_user=admin
```

## Playbook: що робити

```yaml
- name: Web servers
  hosts: web
  become: true                       # sudo
  vars:
    app_port: 3000

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Copy the configuration
      ansible.builtin.template:
        src: nginx.conf.j2
        dest: /etc/nginx/nginx.conf
        mode: "0644"
      notify: Reload nginx

    - name: nginx is running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
```

```bash
ansible-playbook -i inventory.ini site.yml --check --diff   # репетиція
ansible-playbook -i inventory.ini site.yml
```

## Головні ідеї

- **Модуль** (`apt`, `copy`, `service`): невелика програма, що робить щось одне.
- **Ідемпотентність**: модулі описують *стан*. «nginx present» нічого не робить, якщо він уже є (`ok`), і встановлює, якщо нема (`changed`).
- **Handler**: завдання, яке виконується **один раз наприкінці** й лише якщо його сповістили: nginx перезавантажиться тільки тоді, коли конфігурація справді змінилася.
- **Template** (Jinja2): файл із підстановками `{{ app_port }}`.
- **Role**: тека із завданнями, шаблонами та змінними для повторного використання. Готові є в Ansible Galaxy.
- **Vault**: зашифровані змінні: `ansible-vault encrypt secrets.yml`.

## Уникайте shell

`shell` і `command` не ідемпотентні: Ansible не знає, що вони змінюють. Якщо без них ніяк, скажіть, як упізнати, що все вже зроблено:

```yaml
- name: Unpack the application
  ansible.builtin.command: tar -xzf /tmp/app.tgz -C /opt/app
  args:
    creates: /opt/app/bin/server      # пропустити, якщо це вже є
```

## Terraform чи Ansible?

| | Terraform | Ansible |
| --- | --- | --- |
| Найкращий у | створенні інфраструктури | налаштуванні того, що всередині |
| Пам'ятає стан | так (файл стану) | ні, щоразу дивиться |
| Видаляє те, чого вже немає в коді | так | ні |

Не суперники, а напарники.
