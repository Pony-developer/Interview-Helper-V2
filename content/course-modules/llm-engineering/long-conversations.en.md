A model remembers nothing, so the app sends the whole conversation each time. For ten messages that's fine. For two hundred it's slow, expensive and, what's worse, inaccurate.

## How the price grows

```python
def input_tokens(turns, per_turn=400, system=1500, keep=None):
    """The input tokens of a whole chat. keep: how many last turns are sent."""
    return sum(system + per_turn * min(t, keep or t) for t in range(1, turns + 1))

for turns in (10, 50, 200):
    print(f"{turns:>3} turns: {input_tokens(turns):>9,} tokens, with the last 10 turns only {input_tokens(turns, keep=10):>7,}")
```

```text
 10 turns:    37,000 tokens, with the last 10 turns only  37,000
 50 turns:   585,000 tokens, with the last 10 turns only 257,000
200 turns: 8,340,000 tokens, with the last 10 turns only 1,082,000
```

The history is paid for again with every message, so the total grows as a square. Caching makes the repeated part several times cheaper, but the length remains, and in a long history the model finds what it needs less well.

## What to do with old messages

**Trim.** Send the last N turns. It's simple and predictable, but the assistant suddenly forgets the customer's name and the agreement at the beginning.

**Summarize.** Replace old turns with a summary written by a model, and leave the last few as they are. It keeps the meaning, but costs an extra request and may lose a detail.

**Store facts separately.** The number of the order, the language, the chosen product go into fields of your database and are added to each request as data. This is the most reliable, because facts don't depend on a retelling.

In practice they're combined: facts in the database, a summary of the old part, the last turns word for word.

Some providers can do compaction on their side. Then you just have to send back everything that came, including special blocks. But understand what's being lost: a user will ask *you* why the assistant has forgotten.

## The rules of cutting

- **Cut by whole turns**: from one question of the user to the next. A `tool_use` without its `tool_result`, or the other way round, is an error 400.
- **The first message is from the user.**
- **Compact rarely but a lot.** Each change of the history resets the cache. It's better to cut in half once than to throw out one message each time.
- **Old results of tools go first.** A table of 300 rows from the beginning of the conversation isn't needed any more, but its place in the history costs the most.

## What to ask from a summary

"Summarize the conversation" gives a retelling of the plot. You need something else: what's necessary to **continue**. Ask for sections:

> - who the user is and what they want;
> - what has been decided and done, with exact numbers;
> - what was tried and didn't work;
> - what remains open.

And check: take a real long conversation, compact it and ask questions about its beginning. What's lost should go into the facts.

## Where to keep a conversation

In your database, as separate messages with the time, the version of the prompt and the model. **Keep everything**, even if you send only a part to the model: the user will scroll up, and you'll need to look into a complaint.

- Check that the conversation belongs to the one who's asking for it: an identifier in the address isn't a pass.
- Don't accept the history **from the browser**: anyone can put a message "from the assistant" there with a promise of a 100% discount. The browser sends only the new message, and the server takes the rest from the database.
- Decide how long to keep and how to delete: these are personal data.

## When to begin a new conversation

A new topic is a new conversation. Old messages don't just cost money, they mislead: the model may answer about the last order instead of the new one. Make the button "New chat" noticeable, and an assistant for one task may simply have no history: each request is independent.

## The user edits an earlier message

"Edit" means a new branch: everything after the changed message is thrown away or kept as another version. Don't leave old answers after a new question: for the model they'd be a strange dialogue with itself. And repeat "try again" with the same history **without** the bad answer, otherwise the model will hold on to it.
