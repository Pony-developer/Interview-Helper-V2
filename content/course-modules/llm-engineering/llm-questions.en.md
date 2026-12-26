Everything in this course comes down to one idea: **a model proposes, and your code checks and decides**. Here's a list to go through before launch, and questions that are asked about it in interviews.

## Before launch

**The task**
- It's known what a good answer is, and there's a set of cases with a measured result.
- There's a simple version for comparison: a rule or a search.
- The app says that a program is answering, and there's a way to a person.

**Reliability**
- Every stop reason is handled, not only `end_turn`.
- There's a timeout, a limited number of repeats with growing pauses, and a clear message when nothing helped.
- The output is checked: by a schema, by business rules, against the source.
- Loops with tools have a maximum number of steps.

**Safety**
- The key is only on the server. There are no secrets in prompts.
- Tools check the rights by the session. Changes are confirmed by a person.
- Somebody else's text has been tried with injections: in a letter, a document, an image.
- The output isn't inserted as HTML, and links go only to allowed sites.

**Money and speed**
- The usage is written down for each request, and there are limits per user and for the whole app.
- The cache works: tokens read aren't 0.
- The p95 of the time is known, not only the average.

**Afterwards**
- The version of the prompt and the model are written down with each answer.
- It's clear how to go back to the previous version within a minute.
- A complaint becomes a new case in the set.

## Questions about basics

**What's a token, and why does it matter?** A piece of text from the model's vocabulary, usually a part of a word. Price, limits and speed are counted in tokens. Ukrainian text takes more of them than English.

**What does temperature do?** It changes how readily less likely tokens are chosen. At zero, answers are more stable but not necessarily correct or completely identical. Some new models have no such parameter.

**How does a model remember a conversation?** It doesn't. The app sends the history each time. When it gets long, it's trimmed or summarized, and important facts are kept in a database.

**What's a context window?** The largest number of tokens of input and output together. A large window doesn't mean that everything in it will be used equally well.

## Questions about reliability

**How do you get JSON reliably?** Output by a schema, then Pydantic and business rules. Check the stop reason. The schema guarantees the form, not the truth.

**How do you fight hallucinations?** Give the source, allow "I don't know", ask for quotes and check them by code, and check facts against data. Measure on a set of cases. It can't be removed completely, so think through what happens in case of a mistake.

**How do you know that a new prompt is better?** The same set of cases for both versions, several runs, a comparison case by case: what's been fixed and what's been broken. A few examples may be luck.

**What do you do with a 429 and with a 400?** 429: wait, as the header says, and repeat; limit the flow. 400: the request itself is wrong, repeating is useless.

## Questions about tools and safety

**Describe how a tool call works.** The model returns a name and arguments, the code checks and runs them, sends back the result with the same identifier, and the model goes on. The model doesn't run anything itself.

**What's prompt injection, and how do you protect yourself?** Instructions hidden in data. There's no complete protection in the prompt, so limit the consequences: the least rights, confirmation by a person, no way out for private data.

**Why confirm an action by code and not by the model's text?** Because the text may have been influenced. The user must see the real arguments of the call.

## Questions about cost and choice

**How do you choose a model?** A shortlist from public data, then your own test: quality, price of a finished task, p95. Begin with a strong one and go down while the quality holds.

**How do you make an app cheaper without losing quality?** Measure where tokens go; remove the superfluous; a cache of the stable beginning; batches for what can wait. Only then lower effort and a smaller model, with a test.

**How do you speed up an answer?** A stream, shorter output, less reasoning, fewer steps, independent requests in parallel.

**When don't you need an LLM?** When a rule or a small classifier copes, when an exact calculation is needed, or when a mistake is unacceptable and there's nothing to check it with.

## How to talk about your project

Be ready to tell about one app of yours in five minutes: what the task was, how you measured quality, what broke and how you found it, how much a request costs. A story about a **failure you found and fixed** convinces more than a list of tools. If you haven't got one yet, take the project of this module, put in a real model, collect 30 cases and measure.
