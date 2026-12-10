Turn the first half hour of a server's life into an Ansible playbook `harden.yml` for the group `all`, with administrator rights:

1. The package **`unattended-upgrades`** is installed (module `apt`).
2. The file **`/etc/ssh/sshd_config.d/hardening.conf`** is created with the module `copy` (`content`), mode `"0600"`, and contains the lines `PermitRootLogin no` and `PasswordAuthentication no`. Before replacing the file Ansible must **check** it: `validate: /usr/sbin/sshd -t -f %s`.
3. A change of this file notifies the handler **`Reload ssh`**, which reloads the service `ssh`.
4. The firewall (module `community.general.ufw` or `ufw`): allow port `22` **only from** `198.51.100.0/24`.
5. Allow ports `80` and `443` for everyone (a `loop` is welcome).
6. The last task turns the firewall on with the policy `deny` for incoming traffic (`state: enabled`, `policy: deny`).
