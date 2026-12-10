Servers, containers and CI runners nearly all run Linux, so a DevOps interview always includes some of it. Here is the minimum you use every day.

## The file system

| Path | What lives there |
| --- | --- |
| `/etc` | configuration files |
| `/var/log` | logs |
| `/var/lib` | data of services (databases, Docker) |
| `/home/user`, `/root` | home folders |
| `/tmp` | temporary files |
| `/proc`, `/sys` | a live view of the kernel and processes |

## Permissions

```text
-rwxr-x---  1 app  web  512 deploy.sh
 │││└┬┘└┬┘     │    │
 ││└ group │   owner group
 │└ owner  others
 type
```

Each triple is **r**ead (4), **w**rite (2), e**x**ecute (1), so `rwxr-x---` is `750`.

```bash
chmod 750 deploy.sh      # or: chmod u+x deploy.sh
chown app:web deploy.sh  # owner and group
```

`chmod 777` is never the fix: find out which **user** the process runs as and give that user access. On a folder, `x` means "may enter".

## Processes and signals

```bash
ps aux | grep node     # running processes
top                    # CPU and memory (or htop)
kill 1234              # SIGTERM (15): please finish
kill -9 1234           # SIGKILL: die now, no cleanup
```

A good service catches **SIGTERM**, finishes current requests and exits. Docker and Kubernetes send SIGTERM first and SIGKILL after a grace period.

## Services: systemd

```bash
systemctl status nginx      # running? last log lines
systemctl restart nginx
systemctl enable nginx      # start at boot
journalctl -u nginx -f      # follow its logs
```

## "The server is slow": the first minute

```bash
uptime            # load average: compare with the number of CPUs
free -h           # memory; look at "available"
df -h             # disk space;  df -i for inodes
du -sh /var/* | sort -h     # what takes the space
ss -tulpn         # which process listens on which port
dmesg | tail      # kernel messages, e.g. "Out of memory: Killed process"
```

Load average 8 on an 8-core machine is busy; on 2 cores it is overloaded. A full disk breaks things in surprising ways, so check `df -h` early. If `df` shows a full disk but `du` doesn't find the files, a process still holds a **deleted file** open: `lsof +L1`.

## Text tools

```bash
grep -i error app.log | tail -20
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head   # top client IPs
find /var/log -name "*.log" -mtime +7
tail -f app.log
```
