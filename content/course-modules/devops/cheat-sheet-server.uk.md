Друга шпаргалка: сервери, мережі, інфраструктура та Git.

## Із сервером біда: перша хвилина

```bash
uptime                         # навантаження
free -h                        # пам'ять
df -h; df -i                   # диск; inode
top -o %CPU                    # хто їсть процесор
ss -tulpn                      # хто що слухає
journalctl -p err -S -1h       # помилки за останню годину
dmesg -T | tail                # що каже ядро? (OOM!)
systemctl --failed             # сервіси, що впали
```

## Файли й текст

```bash
find / -xdev -size +500M 2>/dev/null          # великі файли
du -xh / --max-depth=2 | sort -h | tail       # великі теки
lsof +L1                                      # видалені, але ще відкриті
grep -rn "text" src/ --include=*.ts
awk '{print $9}' access.log | sort | uniq -c | sort -rn   # статуси в лозі
sed -i 's/old/new/g' file
tar -czf backup.tgz folder/ ; tar -xzf backup.tgz
jq '.items[] | select(.status=="failed") | .name' data.json
```

## Мережа

```bash
curl -sS -o /dev/null -w '%{http_code} %{time_total}s\n' https://example.com
curl -v --resolve example.com:443:10.0.0.5 https://example.com   # в обхід DNS
dig +short example.com ; dig +trace example.com
nc -vz host 5432                              # чи відкритий порт?
openssl s_client -connect host:443 -servername host </dev/null | openssl x509 -noout -dates
traceroute host ; mtr host
ssh -L 5432:db.internal:5432 bastion          # тунель
```

| Симптом | Куди дивитися |
| --- | --- |
| `connection refused` | порт ніхто не слухає |
| `timeout` | фаєрвол, security group, маршрут |
| `could not resolve host` | DNS |
| 502 | застосунок за проксі впав |
| 503 | немає здорових копій |
| 504 | застосунок надто повільний |
| 429 | ви питаєте надто часто |

## Terraform

```bash
terraform init -upgrade
terraform fmt -recursive && terraform validate
terraform plan -out=tfplan
terraform apply tfplan
terraform state list
terraform state show aws_s3_bucket.files
terraform plan -refresh-only                  # дрейф
terraform apply -replace=aws_instance.web
```

## Git на випадок біди

```bash
git log --oneline --graph --all -20
git revert COMMIT                             # скасувати у спільній гілці
git reset --soft HEAD~1                       # розкомітити, зберігши зміни
git reflog                                    # знайти загублене
git bisect start; git bisect bad; git bisect good v1.4.0
git blame -L 10,20 file
git push --force-with-lease                   # ніколи простий --force
```

## Сигнали, права, cron

```text
 SIGTERM 15  зупинись, прошу    SIGKILL 9  помри        SIGHUP 1  перечитай конфіг
 chmod 755   rwxr-xr-x          644  rw-r--r--          600  rw-------
 */5 * * * *  кожні 5 хв        0 3 * * *  о 03:00      0 9 * * 1-5  у будні о 09:00
```

## Числа, які варто пам'ятати

| | |
| --- | --- |
| Доступ до пам'яті | ~100 нс |
| Читання з SSD | ~100 мкс |
| У межах дата-центру | ~0,5 мс |
| Між континентами | ~100 мс |
| 99,9 % на місяць | 43 хвилини простою |
| Доба | 86 400 секунд |
