Stateless applications are easy: any pod can replace any other. Databases aren't: each copy has its own data.

## Storage: PV, PVC, StorageClass

- **PersistentVolumeClaim** (PVC): the application's request, "I need 10 GB".
- **PersistentVolume** (PV): the actual disk.
- **StorageClass**: how to create a disk automatically ("fast SSD in AWS").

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

| Access mode | Who can mount it |
| --- | --- |
| `ReadWriteOnce` | one node (ordinary cloud disks) |
| `ReadOnlyMany` | many nodes, reading |
| `ReadWriteMany` | many nodes, writing (NFS, EFS, Azure Files) |

`emptyDir` is a temporary folder that lives as long as the pod, useful for caches and for sharing files between containers.

Beware of `reclaimPolicy: Delete`: removing the PVC removes the disk with the data.

## StatefulSet

| | Deployment | StatefulSet |
| --- | --- | --- |
| Pod names | random: `api-7d9f-x2k` | stable: `db-0`, `db-1` |
| Disk | shared or none | own PVC for each pod |
| Start order | all at once | one by one |
| DNS | one Service name | each pod: `db-0.db` |

A StatefulSet gives stable identity, **but it doesn't set up replication or backups**. For a real database in Kubernetes use an **operator** (CloudNativePG, for example) or, simpler still, a managed cloud database. "I'd keep the database outside the cluster unless there's a reason" is a respectable interview answer.

## Job and CronJob

A **Job** runs a task to completion and retries on failure: a migration, an import. A **CronJob** creates Jobs on a schedule:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-report
spec:
  schedule: "0 3 * * *"         # every day at 03:00
  timeZone: Europe/Kyiv
  concurrencyPolicy: Forbid     # don't start if the last one still runs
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

The five cron fields:

```text
 ┌ minute ┌ hour ┌ day of month ┌ month ┌ day of week (0 = Sunday)
 0        3      *              *       *       → daily at 03:00
 */15     *      *              *       *       → every 15 minutes
 0        9      *              *       1-5     → 09:00 on weekdays
```

A CronJob may occasionally run twice or not at all, so make the task **idempotent**.
