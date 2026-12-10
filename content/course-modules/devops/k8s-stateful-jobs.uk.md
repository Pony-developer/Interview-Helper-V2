Із застосунками без стану легко: будь-який под замінить інший. З базами ні: кожна копія має власні дані.

## Сховище: PV, PVC, StorageClass

- **PersistentVolumeClaim** (PVC): запит застосунку «мені треба 10 ГБ».
- **PersistentVolume** (PV): власне диск.
- **StorageClass**: як створити диск автоматично («швидкий SSD в AWS»).

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: uploads
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: standard
  resources:
    requests:
      storage: 10Gi
```

| Режим доступу | Хто може під'єднати |
| --- | --- |
| `ReadWriteOnce` | один вузол (звичайні хмарні диски) |
| `ReadOnlyMany` | багато вузлів, читання |
| `ReadWriteMany` | багато вузлів, запис (NFS, EFS, Azure Files) |

`emptyDir` — тимчасова тека, що живе разом із подом; зручна для кешу й обміну файлами між контейнерами.

Остерігайтеся `reclaimPolicy: Delete`: видалення PVC видаляє диск із даними.

## StatefulSet

| | Deployment | StatefulSet |
| --- | --- | --- |
| Імена подів | випадкові: `api-7d9f-x2k` | сталі: `db-0`, `db-1` |
| Диск | спільний або жодного | власний PVC кожному поду |
| Порядок старту | усі одразу | по одному |
| DNS | одне ім'я Service | кожен под: `db-0.db` |

StatefulSet дає сталу ідентичність, **але не налаштовує реплікації чи резервних копій**. Для справжньої бази в Kubernetes беріть **оператор** (наприклад, CloudNativePG) або, ще простіше, керовану базу в хмарі. «Я тримав би базу поза кластером, якщо немає вагомих причин» — гідна відповідь на співбесіді.

## Job і CronJob

**Job** виконує завдання до кінця й повторює після помилки: міграція, імпорт. **CronJob** створює Job за розкладом:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-report
spec:
  schedule: "0 3 * * *"         # щодня о 03:00
  timeZone: Europe/Kyiv
  concurrencyPolicy: Forbid     # не починати, якщо попередній ще працює
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: report
              image: ghcr.io/acme/report:1.0
```

П'ять полів cron:

```text
 ┌ хвилина ┌ година ┌ день місяця ┌ місяць ┌ день тижня (0 = неділя)
 0         3        *             *        *       → щодня о 03:00
 */15      *        *             *        *       → кожні 15 хвилин
 0         9        *             *        1-5     → о 09:00 у будні
```

CronJob зрідка може запуститися двічі або не запуститися, тож робіть завдання **ідемпотентним**.
