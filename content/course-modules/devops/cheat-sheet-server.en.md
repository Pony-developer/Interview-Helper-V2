The second sheet: servers, networks, infrastructure and Git.

## A server is in trouble: the first minute

```bash
uptime                         # load
free -h                        # memory
df -h; df -i                   # disk; inodes
top -o %CPU                    # who's eating the processor
ss -tulpn                      # who's listening on what
journalctl -p err -S -1h       # errors in the last hour
dmesg -T | tail                # what does the kernel say? (OOM!)
systemctl --failed             # fallen services
```

## Files and text

```bash
find / -xdev -size +500M 2>/dev/null          # big files
du -xh / --max-depth=2 | sort -h | tail       # big folders
lsof +L1                                      # deleted but still open
grep -rn "text" src/ --include=*.ts
awk '{print $9}' access.log | sort | uniq -c | sort -rn   # statuses in a log
sed -i 's/old/new/g' file
tar -czf backup.tgz folder/ ; tar -xzf backup.tgz
jq '.items[] | select(.status=="failed") | .name' data.json
```

## Network

```bash
curl -sS -o /dev/null -w '%{http_code} %{time_total}s\n' https://example.com
curl -v --resolve example.com:443:10.0.0.5 https://example.com   # bypass DNS
dig +short example.com ; dig +trace example.com
nc -vz host 5432                              # is the port open?
openssl s_client -connect host:443 -servername host </dev/null | openssl x509 -noout -dates
traceroute host ; mtr host
ssh -L 5432:db.internal:5432 bastion          # tunnel
```

| Symptom | Where to look |
| --- | --- |
| `connection refused` | nothing listens on the port |
| `timeout` | firewall, security group, route |
| `could not resolve host` | DNS |
| 502 | the application behind the proxy has crashed |
| 503 | no healthy copies |
| 504 | the application is too slow |
| 429 | you're asking too often |

## Terraform

```bash
terraform init -upgrade
terraform fmt -recursive && terraform validate
terraform plan -out=tfplan
terraform apply tfplan
terraform state list
terraform state show aws_s3_bucket.files
terraform plan -refresh-only                  # drift
terraform apply -replace=aws_instance.web
```

## Git for emergencies

```bash
git log --oneline --graph --all -20
git revert COMMIT                             # undo on a shared branch
git reset --soft HEAD~1                       # uncommit, keep the changes
git reflog                                    # find what was lost
git bisect start; git bisect bad; git bisect good v1.4.0
git blame -L 10,20 file
git push --force-with-lease                   # never plain --force
```

## Signals, permissions, cron

```text
 SIGTERM 15  please stop        SIGKILL 9  die          SIGHUP 1  reread the config
 chmod 755   rwxr-xr-x          644  rw-r--r--          600  rw-------
 */5 * * * *  every 5 min       0 3 * * *  at 03:00     0 9 * * 1-5  weekdays at 09:00
```

## Numbers worth remembering

| | |
| --- | --- |
| Memory access | ~100 ns |
| SSD read | ~100 µs |
| Within a data centre | ~0.5 ms |
| Between continents | ~100 ms |
| 99.9 % a month | 43 minutes of downtime |
| A day | 86,400 seconds |
