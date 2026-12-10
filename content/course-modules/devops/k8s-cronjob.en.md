Back up the database every night with a CronJob:

1. Name `db-backup`, `apiVersion: batch/v1`.
2. Runs **every day at 02:30**.
3. If the previous backup is still running, a new one must **not** start.
4. The Job retries a failed pod at most **2** times (`backoffLimit`), and pods restart **`OnFailure`**.
5. Keep the last **3** successful Jobs (`successfulJobsHistoryLimit`).
6. The container `backup` uses the image `ghcr.io/acme/pg-backup:2.1`.
7. `PGPASSWORD` comes from the Secret `db-credentials`, key `password`.
8. The claim `backups` (a PVC) is mounted at `/backups`.
