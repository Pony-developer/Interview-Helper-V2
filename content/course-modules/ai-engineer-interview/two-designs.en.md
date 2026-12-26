Let's go through two tasks the way they'd sound at an interview. Close the text after each heading and try to answer yourself first.

## Task 1: an assistant for support

**Clarifications.** 50,000 conversations a day, two languages. It should answer questions about rules and orders and make refunds. Now people do this: 4 minutes for a conversation. Success: 50% of conversations closed without a person, with complaints not growing.

**The scheme.** The client → a check of rights, masking of personal data → a router (a small model) → one of three paths → a check of the answer → the client.

- *A question about rules*: a hybrid search, 5 chunks, an answer with references.
- *An order*: a tool that reads the database **with the client's id from the session** and not from the text.
- *A refund*: the rules are checked by code. Up to a certain sum automatically, above it a person confirms.

**Deeper: when to pass it to a person.** If the client asks for it; if nothing has been found; if there's a refusal of a check; if the topic is dangerous (health, a threat of a court). We pass the history and a short summary, so that the client doesn't repeat it all.

**Evaluation.** 300 real conversations with the right outcome. We look at the topic, the found chunk, the action in the database. Forbidden actions are counted separately, and there must be zero of them. Release: first hints to the staff, then 5% of clients, then more.

**What will break.** The provider is unavailable: a spare model, and then an honest "a person will answer you". An injection in the text: the tools only see this client's data. Growth tenfold: the money first of all, so a cache and a small model.

## Task 2: data from invoices

**Clarifications.** 100,000 scans a day from 3,000 suppliers. The number, the date, the sums and the lines are needed. An answer isn't urgent: by the morning. A mistake in a sum costs money.

**What's different here.** Nobody's waiting for the answer, so we take **batch processing**: usually it's half the price. No agent is needed: the steps are always the same.

**The scheme.** A file → recognition (a model that sees images, or OCR) → extraction by a schema → checks by code → a database, or a queue for a person.

**Deeper: how to find mistakes without people.** The model's own "I'm sure" is worth little. But an invoice checks itself: the sum of the lines must be equal to the total, the VAT must match the rate, the supplier must be in the directory, the number mustn't be repeated. What hasn't passed goes to a person.

```python
invoices, wrong = 100_000, 0.06                            # a day; the model makes a mistake in 6% of invoices
for caught, false_alarms in ((0.0, 0.0), (0.7, 0.02), (0.95, 0.03)):
    checked = invoices * (wrong * caught + (1 - wrong) * false_alarms)
    missed = invoices * wrong * (1 - caught)
    print(f"checks catch {caught:.0%}: {checked:,.0f} go to people ({checked * 2 / 60 / 8:.0f} employees), {missed:,.0f} mistakes get into the database")
```

```text
checks catch 0%: 0 go to people (0 employees), 6,000 mistakes get into the database
checks catch 70%: 6,080 go to people (25 employees), 1,800 mistakes get into the database
checks catch 95%: 8,520 go to people (36 employees), 300 mistakes get into the database
```

Two minutes for an invoice, eight hours a day. This table is the answer to "is the project worth it?": before it, all the 100,000 were entered by hand, and that's more than four hundred employees.

**Evaluation.** 500 invoices filled in by two people. Accuracy **by fields**: 99% for a date and 91% for sums isn't the same as "95% on average". Separately by suppliers: a new form breaks things unnoticeably.

## What the two have in common

- the data from the outside isn't trusted, and what's important is checked by code;
- there's a place where a person comes in, and it's designed rather than accidental;
- the evaluation appears on the scheme and not "later";
- every choice is explained by the conditions from the first five minutes.

If you've done just this, the design is good, even if the boxes were drawn crookedly.

## Other tasks for training

A search for an online shop; a summary of doctors' notes; moderation of comments; an assistant for programmers over an internal repository; analysis of calls. For each, take 30 minutes, a sheet of paper, and a timer.
