"We have backups", said the administrator. They hadn't been restored once, and on the day of the disaster the files turned out to be empty. Write `backup.sh` that can be trusted:

1. Strict mode.
2. `DATABASE_URL` and `BACKUP_BUCKET` are **required** environment variables (`${NAME:?…}`).
3. The file name contains the date and time (`date +…`); the work goes on in a temporary folder that a `trap` cleans up.
4. `pg_dump` in the custom format (`--format=custom`, or `-Fc`) into the file.
5. **Check the copy**: the file isn't empty (`-s`) and `pg_restore --list` can read it.
6. Upload it: `aws s3 cp` to `s3://$BACKUP_BUCKET/…` (in quotes).
7. At the very end report success to the monitoring: `curl -f` to `https://monitor.example.com/ping/db-backup`. If the script fails anywhere, the signal isn't sent, and monitoring raises an alarm itself.
