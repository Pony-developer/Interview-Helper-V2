Робіть резервну копію бази щоночі за допомогою CronJob:

1. Ім'я `db-backup`, `apiVersion: batch/v1`.
2. Запускається **щодня о 02:30**.
3. Якщо попередня копія ще створюється, нова **не** починається.
4. Job повторює невдалий под не більше **2** разів (`backoffLimit`), поди перезапускаються **`OnFailure`**.
5. Зберігаються останні **3** успішні Job (`successfulJobsHistoryLimit`).
6. Контейнер `backup` використовує образ `ghcr.io/acme/pg-backup:2.1`.
7. `PGPASSWORD` береться із Secret `db-credentials`, ключ `password`.
8. PVC `backups` під'єднано до `/backups`.
