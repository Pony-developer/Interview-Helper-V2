Prepare a user's question for the search. The model may answer anything at all, so each function must have a way out.

**`standalone(question, history, model, last)`**

- without a history return the question as it is, don't ask the model;
- otherwise fill in the template `REWRITE`: `history` is the last `last` messages as lines `role: text`;
- remove spaces and quotation marks `"` around the answer. It's suitable if it isn't empty, is on one line, has at most 200 characters and hasn't lost any of the `codes` of the question;
- if it isn't suitable, return the last question of the **user** from the history and this one, separated by a space.

**`variants(question, model, n)`** returns the question itself and after it at most `n` others. Take the JSON array from the first `[` to the last `]`: a model may write something around it. Skip everything that isn't a non-empty string, and repeats regardless of case. If the JSON is broken, only the question remains.

**`search_all(questions, search, k)`** searches for each question and merges the lists: `1 / (60 + place)`, equal ones by id. If one search raises `ConnectionError`, continue without it; if all of them have failed, raise the error.

## Expected output

```text
How long is the warranty on the lamp Aurora?
Rewrite the last question so that it's clear without the conversation. Answer with the question only.
user: Do you have the lamp Aurora?
assistant: Yes, there are 3 left.
user: Is it bright?
assistant: Up to 60 W.
Last question: And the warranty?
the first question isn't sent: Where are you? 1
a fallback: Is it bright? What's E-4071?
a fallback: Is it bright? What's E-4071?
a fallback: Is it bright? What's E-4071?
a fallback: Is it bright? What's E-4071?
codes are in place: What does the error e-4071 of the lamp Aurora mean?
['How do I get a refund?', 'Return of money', 'Money back', 'Cancel a payment']
['How do I get a refund?']
['How do I get a refund?']
['How do I get a refund?']
['How do I get a refund?', 'Money back']
one question: ['delivery', 'prices']
three questions: ['cards', 'refunds', 'delivery']
one of them failed: ['cards', 'refunds']
all of them failed: ConnectionError
```
