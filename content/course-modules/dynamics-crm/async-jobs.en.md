An asynchronous step runs **after** the user's save is finished, as a *system job*. Look at the **Event pipeline**:

```
Create account "Coho Winery" · depth 1
  30 Main operation · Create is written to the database
  40 PostOperation · NotifyErp → queued as a system job
System job · NotifyErp (async)
```

## What changes

| | Synchronous | Asynchronous |
| --- | --- | --- |
| The user waits | yes | no |
| Stages | 10, 20, 40 | 40 only |
| Can refuse the save | yes | no, it's done already |
| Changes to the Target | saved (10, 20) | lost: use `service.Update` |
| An error | undoes everything | marks the job as failed; the save stays |
| Order | defined (`order`) | not guaranteed |

## When to choose it

- it takes long: emails, documents, calls to other systems;
- it may fail without making the user's save wrong;
- the result isn't needed on screen right away.

Validation never goes async: by the time it runs, the bad data has been saved. If one plug-in does both, **split it**: a synchronous step that checks, an asynchronous one that announces.

## Failures nobody sees

The user doesn't see an asynchronous error. Somebody has to:

- in a real environment, *Settings → System Jobs* lists failed jobs, with the error;
- the trace log keeps what the plug-in wrote;
- retries happen for some errors; *your* exceptions aren't retried.

So an async plug-in should trace generously, and important failures should end up somewhere people look: a task, a notification, a monitoring system.

## The data may have changed

Between the save and the job, someone else may have changed the record. An async plug-in should rely on the **post-image** registered with the step, or read the record again, and never assume that the Target is the current state.

## In an interview

- Compare synchronous and asynchronous steps in four points.
- *An email plug-in makes saving slow.* What do you change?
- Where do you find a failed asynchronous plug-in?
