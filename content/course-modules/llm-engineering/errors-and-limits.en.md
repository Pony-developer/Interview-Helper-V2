A model API fails more often than a usual database: requests are long, graphics cards are few, and there are many clients. It isn't an emergency but ordinary weather that you dress for.

## What to repeat and what not to

| Status | Reason | Repeat? |
| --- | --- | --- |
| 400 | an error in the request, too long an input | no, fix the request |
| 401, 403 | the key or the rights | no, call a person |
| 404 | there's no such model | no, check the name |
| 429 | too many requests or tokens | yes, after a pause |
| 500, 502, 503, 529 | a failure or overload on the server | yes, after a pause |
| no answer | the network or a timeout | yes, but remember that the request may have been carried out |

One exception: a 429 may also mean that the monthly budget has been spent. Then waiting for a minute won't help, so look at the type of the error as well, not only at the status.

## How to pause

If the response has a `retry-after` header, wait exactly that long. Otherwise make the pauses longer each time (1, 2, 4 seconds) and add **randomness**:

```python
import random
from collections import Counter

rng = random.Random(0)
clients = 1000

def busiest(delay):
    """1000 clients failed at the same moment. How many come back in the busiest tenth of a second?"""
    return max(Counter(int(delay() * 10) for _ in range(clients)).values())

print("all wait 4 s:", busiest(lambda: 4))
print("from 2 to 4 s:", busiest(lambda: rng.uniform(2, 4)))
print("from 0 to 4 s:", busiest(lambda: rng.uniform(0, 4)))
```

```text
all wait 4 s: 1000
from 2 to 4 s: 70
from 0 to 4 s: 35
```

Without it the clients bring down the server that has only just got up again.

## The SDK already does this

The official SDKs of large providers repeat such errors by themselves, usually twice. So:

- **don't wrap** a call in your own repeats without looking: three attempts by five are fifteen requests;
- set `max_retries` and `timeout` deliberately. The default timeout may be ten minutes, which is right for a night report and absurd for a chat;
- catch what's left by exception types, not by the text of the message: texts change.

```python
import anthropic

client = anthropic.Anthropic(max_retries=3, timeout=30.0)

def ask(messages):
    try:
        return client.messages.create(model="claude-opus-5-6", max_tokens=2000, messages=messages)
    except anthropic.RateLimitError:
        return None        # still too many requests after three retries: put it in a queue
    except anthropic.APIConnectionError:
        return None        # the network or a timeout
    except anthropic.APIStatusError as error:
        if error.status_code >= 500:
            return None    # the service is down: use the fallback
        raise              # a mistake in our code: it must be seen
```

## Rate limits

A provider limits **requests per minute** and, separately, **input and output tokens per minute**. Ten long documents may exhaust the second limit when the first one is hardly touched. For an interactive feature it's a rare case, but for processing an archive it's the main one:

- don't start everything at once: limit the number of simultaneous requests;
- count tokens before sending and slow down **yourself**, instead of colliding with a 429 a thousand times. In the next practice you'll write such a brake, a *token bucket*;
- keep background work apart from the chat, otherwise a night report will take the limit away from the users;
- if the answer isn't needed right now, use **batch processing**: it has separate limits and a lower price.

## When nothing helps

Decide in advance what the user will see:

1. **A fallback model**, of the same provider or of another. Test the prompt with it beforehand: a switch during an outage is a bad time for surprises.
2. **A simpler answer**: search results without a summary, a form instead of a chat.
3. **A queue**: "we'll send the answer by e-mail".
4. **An honest message.** "The assistant is unavailable, try again in a few minutes" is better than an endless spinner.

And set a **limit for the total time**, not only for one attempt: a user won't wait for three attempts of 30 seconds each.

## Repeats and side effects

Repeating a question to a model is safe: at worst you'll pay twice. But if after the answer your code sends a letter or charges a card, the repeat of the **whole** operation will do it twice. Give each operation its own identifier and check whether it's been carried out: we'll do this in the module about tools.
