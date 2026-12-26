Here's a whole interview for 60 minutes. Give the questions to a person who'll ask them, or ask yourself with a timer. After each question there's what a strong answer contains. Don't look there earlier than you've answered.

## Part 1. Getting to know each other, 5 minutes

**Tell us about yourself.** *Strong:* two minutes: who you are now, one project with a number, why this vacancy. Not a retelling of the CV by years.

## Part 2. Short questions, 15 minutes

About a minute and a half for each.

1. **Why does a language model invent things, and what do you do about it?** *Strong:* it continues plausibly; sources, quotations, permission to refuse, checks by code, a measured share; it won't be zero.
2. **What's the difference between precision and recall? Which one matters more for detecting fraud?** *Strong:* definitions in simple words, and then "it depends on what a missed case and a false alarm cost", with an example.
3. **What does a KV cache do?** *Strong:* it stores keys and values of the previous tokens; it speeds up everything after the first token; the price is memory for each conversation.
4. **How do you send 500 requests to a model from Python?** *Strong:* asynchronously with a limit, a timeout, retries with growing pauses, a separate handling of failures. If it isn't urgent, batch processing.
5. **When isn't RAG needed?** *Strong:* few documents, or a matter of style and not knowledge, or the answer is in a table, and then it's a request to a database.
6. **How will you find out that a new prompt is better?** *Strong:* the same set of cases, a comparison in pairs, categories, a look at the spoiled ones, a gradual release.
7. **What's the danger of an agent that reads mail?** *Strong:* an injection; private data plus foreign text plus a way outside; limited rights and confirmations.
8. **What's overfitting, and can a prompt be overfitted?** *Strong:* yes, if you correct it for the same twenty cases; keep a part of the cases aside.

## Part 3. Coding, 20 minutes

"Requests with their time in seconds come to a service. Write a class which allows no more than `n` requests for each client in the last `t` seconds."

Think aloud, write it, check it. Below is one of the solutions.

```python
from collections import defaultdict, deque

class Limiter:
    def __init__(self, n, t):
        self.n, self.t = n, t
        self.times = defaultdict(deque)

    def allow(self, client, now):
        times = self.times[client]
        while times and now - times[0] >= self.t:       # those that have left the window
            times.popleft()
        if len(times) >= self.n:
            return False
        times.append(now)
        return True

limiter = Limiter(2, 10)
print([limiter.allow("olha", now) for now in (0, 1, 2, 10, 10.5, 11)], limiter.allow("ivan", 2))
```

```text
[True, True, False, True, False, True] True
```

*Strong:* they asked whether a refused request counts, and whether exactly `t` seconds is still in the window; said that each time is added and removed once; noticed that clients who don't come any more remain in memory; to the question "and if there are ten servers?" they answered about a common storage, such as Redis.

## Part 4. Design, 15 minutes

"The company has 200 recordings of calls a day. The director wants to know every morning what clients complain about."

*Strong:*

- clarified: the language, the length, who listens to them now, what they'll do with the report, may the recordings leave the company;
- noticed that it's **not much and not urgent**: batches at night, no agent, no vector database;
- a scheme: recognition → masking of names and numbers → extraction by a schema (topic, complaint, quotation) → grouping → a report with links to the recordings;
- an evaluation: 50 calls marked by people, accuracy by topics, a check that the quotation is really in the text;
- counted: 200 calls of 5 minutes is about a thousand minutes, and it's cents or dollars a day and not thousands;
- offered to start with a simple version in a week and to ask the director whether the report has changed anything.

## Part 5. Your questions, 5 minutes

Ask at least two. "How do you check the quality now?" is always suitable.

## The analysis

Go through the table from the previous lecture. Write down three things to correct and the date of the next rehearsal. And then the last practice of this course: a task for an hour, in which there's a bit of everything.
