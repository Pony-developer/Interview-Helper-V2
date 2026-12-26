An agent began with four tools. A month later there are sixty: a calendar, mail, documents, accounting. And it started working worse, although it can do more. Let's see why and what to do about it.

## What superfluous tools cost

- **Room.** The descriptions of all the tools go into **every** request. Sixty tools of 300 tokens each are 18,000 tokens before the first word of the task.
- **Mistakes.** `search_mail`, `find_message` and `get_letters` look the same to a model. If you yourself hesitate which one is needed, so will it.

## First of all, tidy up

1. **Remove** what's never called, according to the log.
2. **Join** what's always called together, or make one tool with a parameter: `calendar(action="move", …)` instead of five. But don't join reading with writing: they need different permissions.
3. **Name by one rule**: `calendar_search`, `calendar_create`, `mail_search`. The beginning of the name says which system it's from.
4. **Divide by tasks.** An agent that answers guests doesn't need the tools of accounting.

It's important that the set of tools **doesn't change in the middle of a run** without need. In a request the descriptions stand at the very beginning, so changing them throws away the whole cache.

## A search for tools

If there really have to be many of them, don't load all the descriptions. Give the model one tool, `find_tools(query)`, and add the full descriptions of only those found.

```python
tools = {
    "calendar_create": "Create an event in the calendar with a date, a place and guests",
    "calendar_search": "Find events in the calendar by date or name",
    "mail_send": "Send a letter to one or several addresses",
    "invoice_create": "Create an invoice for a client with an amount in UAH",
}

def find_tools(query, limit=2):
    words = set(query.lower().split())
    score = lambda name: len(words & set((name.replace("_", " ") + " " + tools[name]).lower().split()))
    return [name for name in sorted(tools, key=score, reverse=True) if score(name)][:limit]

print(find_tools("create an invoice"))
print(find_tools("find events on friday"))
print(find_tools("translate"))
```

```text
['invoice_create', 'calendar_create']
['calendar_search']
[]
```

It costs one extra step but saves tens of thousands of tokens on each request. Some providers have this built in: in Claude's API you mark a tool with `defer_loading: true` and add a tool for searching, and descriptions are added to the end of the history, so the cache stays whole. The documentation advises thinking about it from about ten tools.

Leave three to five of the most needed tools always visible: looking for them each time makes no sense.

## One script instead of twenty calls

A task: "how much did we spend on music in the last 12 events?" In the ordinary loop that's 12 calls, 12 results in the history, and then the model adds up the numbers in its head, and may make a mistake.

There's another way: give the model a sandbox where it writes code, and your tools as functions in that code:

```python
total = 0
for event in calendar_search(kind="concert", limit=12):
    for bill in invoices(event=event["id"]):
        if bill["category"] == "music":
            total += bill["amount"]
print(total)
```

One step instead of thirteen, the intermediate results don't get into the history, and the sum is calculated by Python. The price is that you need a reliable sandbox, and permissions have to be checked **inside each function**: the code of the model may call them in any order and any number of times.

## Instructions on demand

It isn't only tools that take up room. "How we make invoices", "how to write to partners", "the rules of the brand": you can't put all of that into the system prompt. The same idea works here: in the prompt there's only a list of names with one line about each, and the agent opens the full text when it needs it. Such folders with instructions and scripts are often called *skills*.

The general rule for tools, instructions and data is one: **show what there is, and load what's needed**. The next module is about this.
