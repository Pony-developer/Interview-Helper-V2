An agent works long, and in a long work something always breaks: the network, a tool, the server on which the agent itself runs. Let's see how to make such a failure an ordinary event, not a catastrophe.

## Three kinds of failures

1. **The tool failed for the agent**: there's no such file, wrong argument. This is information. Return it with the flag of an error and a hint, and the model will choose another way.
2. **The infrastructure failed**: a timeout, "too many requests", error 500. The model has nothing to do with it. Repeat in code with growing pauses, and only if that doesn't help, tell the model that the tool is unavailable.
3. **The agent failed**: it goes in circles, does the wrong thing, says it's done when it isn't. Only the loop can notice this, not the tool.

If you mix up the first two, it'll be bad either way: the model will spend steps on fighting the network, or your code will stubbornly repeat a call with a wrong argument.

## The agent is going in circles

A typical picture: it reads a file, tries to change it, gets an error, reads the same file, tries the same change. Notice this by the pair "name + arguments":

```python
import json
from collections import Counter

def signature(name, args):
    return name + json.dumps(args, sort_keys=True)

calls = [("read", {"path": "a.txt"}), ("edit", {"path": "a.txt", "old": "7 pm"}), ("read", {"path": "a.txt"}),
         ("edit", {"old": "7 pm", "path": "a.txt"}), ("edit", {"path": "a.txt", "old": "7 pm"})]
seen = Counter()
for name, args in calls:
    seen[signature(name, args)] += 1
    if seen[signature(name, args)] == 3:
        print(f"{name} has been called 3 times in the same way: the result won't change. Try something else or ask the user.")
```

```text
edit has been called 3 times in the same way: the result won't change. Try something else or ask the user.
```

The first time a hint is enough. If it doesn't help, stop the run. Be careful with tools where a repetition is normal: "is the build ready?" may be called ten times. Compare then not only the call but also the **result**: the same call with the same result is a circle.

## A journal instead of memory

The process may die at any moment: an update of the server, lack of memory, a power cut. If the whole state is in variables, half an hour of work is lost. That's why a serious agent writes a **journal**: each event (a message of the model, the start of a call, its result) goes to a database *before* the next step.

Then the state is just the journal read from the beginning. Restore it, and continue from where it stopped:

- there's a result in the journal: take it from there, **don't call the tool again**;
- there's a call without a result: we don't know whether it was carried out. Reading can be repeated safely. For writing one needs an idempotency key or a check "has this already been done?";
- there's nothing: carry on as usual.

The second case is the most insidious. The call "transfer the prepayment" was sent, and the process died before the answer. Repeat it, and you'll pay twice. Don't repeat it, and maybe you won't pay at all. It's solved before launch, not after: by a key that the receiving side remembers.

## The same history, to the letter

When continuing, send the model the very same messages it sent and received: with all the special blocks, in the same order. Some models keep service blocks with their reasoning there, and providers check that nobody has edited them. A history rewritten "a bit more neatly" may be rejected, and the cache will certainly be lost.

## Pause and direct

The same journal gives useful abilities almost for free:

- **stop and continue tomorrow**: the state lies in the database, and no process has to wait;
- **steer along the way**: the user writes "not that folder!", and the message is added before the next request;
- **go back**: continue from step 7 in another way, without repeating the first six;
- **investigate**: a complaint a week later is read event by event.

There are ready-made systems for such *durable execution*, for example Temporal, and many agent frameworks have their own saving of state. The idea is the same everywhere: what's been done isn't done again.
