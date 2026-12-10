A new server with a public address is attacked within minutes: bots try passwords around the clock. Here's what to do in the first half hour.

## 1. SSH

```text
# /etc/ssh/sshd_config.d/hardening.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AllowUsers deploy olena
MaxAuthTries 3
X11Forwarding no
```

```bash
sudo sshd -t && sudo systemctl reload ssh     # check first!
```

**Don't close your current session** until you've signed in from a second window. Otherwise you may lock yourself out.

Better still, no SSH from the internet at all: a VPN, a bastion host, AWS Session Manager.

## 2. Firewall: deny everything, open what's needed

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 198.51.100.0/24 to any port 22 proto tcp   # office only
sudo ufw allow 80,443/tcp
sudo ufw enable
```

A surprise: Docker writes its own rules and **bypasses ufw**. A port published with `-p 5432:5432` is open to the world. Bind to `127.0.0.1`.

## 3. Updates

```bash
sudo apt install unattended-upgrades      # security patches on their own
```

Most break-ins use vulnerabilities that were fixed months ago.

## 4. Accounts and rights

- Everyone has their own account and key; no shared `admin`.
- `sudo` only for those who need it; the log shows who did what.
- Services work under their own users without a shell (`/usr/sbin/nologin`).

## 5. Who's knocking

```bash
sudo lastb | head                                  # failed sign-ins
sudo journalctl -u ssh --since today | grep Failed
sudo ss -tulpn                                     # what listens to the outside?
```

`fail2ban` blocks addresses after several failures. Logs should be sent to another machine: a burglar wipes local ones first.

## A habit

Don't do this by hand on each server. Write an Ansible role or, better, bake a ready image with Packer. The **CIS Benchmark** gives the full list for an auditor.

## Signs of a break-in

Strange load on the CPU (a miner), unknown processes and users, new keys in `authorized_keys`, unfamiliar cron jobs, outgoing connections at night. What to do: **isolate** from the network, **don't switch off** (memory holds evidence), take a disk snapshot, change all secrets, and **build the server anew**. You can't clean a hacked one reliably.
