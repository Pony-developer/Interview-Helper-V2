The candidate has gone through the gate. But the set of cases is a hundred examples, and there are thirty thousand clients. So a release isn't a moment but a **process**: first a few people see the new version, and then more and more, if everything's fine.

## Steps

1. **Shadow.** Real requests go to both versions, but the client sees only the old one's answer. The new one's answers are compared afterwards. Nobody will suffer, but you pay twice, and the new version mustn't **do** anything: a shadow assistant doesn't make refunds.
2. **Canary.** 1% of the clients get the new version, then 5%, 25%, 100%. At each step you wait and compare with those who've stayed on the old one.
3. **An A/B test.** The clients are divided in half for a week or two, and they look at the main metric: orders, solved questions. It answers not "is anything broken?" but "is it better for the business?"
4. **Blue/green.** Two full copies of the system, with a switch between them. The transition is instant, and so is the return.

You don't need all of them. For the correction of a prompt a canary is enough, and for a new model of prices a shadow and an A/B test are worth it.

## The same client sees the same version

If the choice is made at random for each request, a client will get different answers to the same question, and the comparison will become senseless. So the version is chosen by a **hash of the client's identifier**:

```python
from hashlib import sha256

def bucket(user, experiment):
    return int(sha256(f"{experiment}:{user}".encode()).hexdigest(), 16) % 100

users = [f"user-{i}" for i in range(10_000)]
for share in (1, 5, 25):
    print(f"{share:>2}%: {sum(bucket(u, 'prompt-8') < share for u in users)} of {len(users)}")
early = {u for u in users if bucket(u, "prompt-8") < 5}
print("those who had the new one still have it:", all(bucket(u, "prompt-8") < 25 for u in early))
print("the same people in another experiment:", sum(bucket(u, "prompt-9") < 5 for u in early), "of", len(early))
```

```text
 1%: 105 of 10000
 5%: 501 of 10000
25%: 2488 of 10000
those who had the new one still have it: True
the same people in another experiment: 22 of 501
```

Nothing needs to be stored: the hash is always the same. The name of the experiment is mixed in so that the same clients don't suffer from every experiment.

## What to compare

Compare the new group with the **old one at the same time**, not with yesterday: on Friday evening everything is different for everyone.

- **Guards**: errors, time, price, complaints, refusals. One of them has got sharply worse, so go back at once and automatically.
- **The main metric**: it's what the change was made for. It needs time and many clients.

And don't look at the canary for five minutes. With 1% of the traffic and a rare error you'll simply see nothing: agree beforehand on **how many requests** are needed for each step.

## A way back

- Rollback is a switch and not a new release. If it takes an hour, you don't have one.
- **Rehearse it**: a button that nobody has pressed for half a year usually doesn't work.
- Keep the old version working until the new one has lived at 100% for at least a few days.
- Think about the **data**: if the new version writes in a new format, will the old one read it?

A **feature flag** is the simplest implementation: the setting `assistant_version = 8 for 5%` is read during work, not at launch. Such a flag also makes a good red button: `assistant = off` and people see an ordinary contact form.

## When the provider changes the model

You haven't released anything, but a model has been declared outdated and will be turned off on a certain date. This is a normal part of life with somebody else's models. Prepare for it as for your own release: the exact name of the version in the settings, a set of cases, a canary. Then moving to a new model takes days, and doesn't happen on the last night.
