**Ansible** configures machines over SSH. Nothing has to be installed on them except Python: it is **agentless**.

## Inventory: which machines

```ini
[web]
web1.example.com
web2.example.com

[db]
db1.example.com ansible_user=admin
```

## Playbook: what to do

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
ansible-playbook -i inventory.ini site.yml --check --diff   # rehearsal
ansible-playbook -i inventory.ini site.yml
```

## Main ideas

- **Module** (`apt`, `copy`, `service`): a small program that does one thing.
- **Idempotence**: modules describe a *state*. "nginx present" does nothing if it's already there (`ok`), and installs it otherwise (`changed`).
- **Handler**: a task that runs **once at the end** and only if something notified it: nginx reloads only when its configuration really changed.
- **Template** (Jinja2): a file with substitutions `{{ app_port }}`.
- **Role**: a folder with tasks, templates and variables that can be reused. Ready-made ones are in Ansible Galaxy.
- **Vault**: encrypted variables: `ansible-vault encrypt secrets.yml`.

## Avoid shell

`shell` and `command` aren't idempotent: Ansible doesn't know what they change. If you must, say how to recognise that it's already done:

```yaml
- name: Unpack the application
  ansible.builtin.command: tar -xzf /tmp/app.tgz -C /opt/app
  args:
    creates: /opt/app/bin/server      # skip if this exists
```

## Terraform or Ansible?

| | Terraform | Ansible |
| --- | --- | --- |
| Best at | creating infrastructure | configuring what's inside |
| Remembers state | yes (state file) | no, looks every time |
| Deletes what's gone from code | yes | no |

Not rivals but partners.
