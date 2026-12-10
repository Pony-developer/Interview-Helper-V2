The table `queue_stats` stores a measurement of each queue every 5 minutes: how many messages were published and how many were processed during that interval.

For **each queue** find out:

| Column | Meaning |
| --- | --- |
| `queue` | queue |
| `backlog` | unprocessed messages at the end (all published − all processed) |
| `max_backlog` | the largest backlog there ever was at the end of any interval |
| `drain_minutes` | how many minutes it will take to empty the queue at the speed of the **last** interval, rounded **up**. `0` if the queue is empty, `NULL` if it isn't shrinking |

The speed of the last interval = (processed − published) per 5 minutes. At the beginning the queues were empty. Sort by queue.

Tip: a window function `sum(…) OVER (PARTITION BY queue ORDER BY at)` gives the backlog at each moment.
