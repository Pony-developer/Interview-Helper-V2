A model is ready. Now somebody has to answer: where does it work, how do requests get to it, and what happens on Friday at seven in the evening, when everyone orders pizza at once?

## Four ways

| Way | When it suits | In our service |
|---|---|---|
| **In batches, on a schedule** | the answer isn't needed at once | a forecast of demand for tomorrow |
| **On request** | somebody is waiting | the time of delivery on the screen |
| **From a queue** | needed soon, but not this very second | sorting complaints by topic |
| **On the device** | no network, or the data mustn't leave the phone | recognizing a photo of a receipt |

Always begin from the top row: a table that's been calculated at night never goes down at seven in the evening. A queue is a good compromise: it smooths out the peaks, and if the model is unavailable, the tasks simply wait.

## An API or your own server

For models of someone else's making there's another choice:

- **A provider's API**: no servers, the strongest models, payment for tokens. But there's dependence on the provider's limits, prices and changes, and the data leaves your company.
- **The same models in your cloud**: through Amazon Bedrock, Google Cloud or Microsoft Foundry. The bill and the access rights are together with everything else, but new features sometimes come later.
- **An open model on your own graphics cards**: the data is with you and the version never changes without you. In return there are servers, updates and night calls.

Your own graphics card is paid for by the hour, whether or not there are requests. So it pays off only with a steady load. You'll count it in the practice.

## How many copies are needed

There's a simple law which works for any queue, **Little's law**: the number of requests inside the system at the same time = how many come per second × how many seconds each lasts.

```python
from math import ceil

def copies(per_second, seconds, at_once, reserve=0.7):
    inside = per_second * seconds                     # Little's law
    return inside, ceil(inside / (at_once * reserve))

for name, per_second in (("in the daytime", 2), ("on Friday evening", 15)):
    inside, needed = copies(per_second, seconds=6, at_once=16)
    print(f"{name}: {inside:.0f} requests at once, {needed} copies")
```

```text
in the daytime: 12 requests at once, 2 copies
on Friday evening: 90 requests at once, 9 copies
```

The reserve of 0.7 is there for a reason: the closer the load is to 100%, the faster the queue grows. At 90% people wait several times longer than at 70%, though it seems that there's still some room.

## Scaling and a cold start

An ordinary service adds a copy in seconds. A copy with a model has to get a machine with a graphics card, download tens of gigabytes and load them into memory: that's **minutes**. Therefore:

- scale by the **length of the queue** or the number of requests at once and not by the load of the processor: it says nothing here;
- begin beforehand: if Friday evening comes every week, there's no need to be surprised by it;
- keep at least one warm copy, or tell the user honestly that the start will take a minute;
- keep the weights close: in the image or on a disk next to it, not on the other side of the world.

## What to put into the container

- the exact versions of the libraries and the model **by hash**;
- two different checks: "the process is alive" and "**the model has been loaded and answers**". Until the second one passes, no requests should be sent there;
- a careful stop: finish the requests that have been begun, and take no new ones;
- a limit of the queue: it's better to refuse at once than to answer in three minutes to a person who's already gone.

## Micro-batches

A graphics card processes 16 examples almost as fast as one. So the server waits for a few milliseconds, collects the requests that have come in and processes them together. The longer it waits, the greater the benefit, and the longer the first one in the batch is delayed. Finding the balance is the task of the next practice.
