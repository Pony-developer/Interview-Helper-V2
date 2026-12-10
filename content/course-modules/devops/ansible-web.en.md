Rewrite the shell script below as an Ansible playbook for the group `web`:

```bash
sudo apt-get update && sudo apt-get install -y nginx
sudo cp nginx.conf /etc/nginx/nginx.conf
sudo systemctl enable --now nginx
sudo systemctl reload nginx
```

1. The play is for hosts `web` and works with administrator rights (`become`).
2. Install `nginx` with the module `apt` (`state: present`).
3. Put the template `nginx.conf.j2` at `/etc/nginx/nginx.conf` with the module `template`.
4. The module `service` makes sure nginx is **started** and **enabled** at boot.
5. nginx reloads (`state: reloaded`) in a **handler** named `Reload nginx`, and only when the configuration has changed (`notify`).
6. Don't use `shell` or `command`.

You may write module names in short (`apt`) or in full (`ansible.builtin.apt`).
