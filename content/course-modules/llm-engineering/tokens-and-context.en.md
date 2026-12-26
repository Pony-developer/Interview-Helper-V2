Tokens are what you pay in, what you wait for and what limits you. It's worth developing a feeling for them.

## How many tokens are in a text

An English word is a little more than one token on average. Other languages, code, tables and numbers are cut into smaller pieces. A tokenizer belongs to a model, so the exact count comes only from its provider: there's a separate request for this, or a library. For a quick estimate, look at the bytes:

```python
texts = {
    "English": "The parcel will arrive on Monday, please wait for a call.",
    "Ukrainian": "Посилка прибуде в понеділок, зачекайте, будь ласка, на дзвінок.",
    "JSON": '{"parcel": {"arrives": "2026-12-28", "call": true, "id": 104238}}',
}
for name, text in texts.items():
    print(f"{name:<9} {len(text):>3} characters {len(text.encode()):>3} bytes")
```

```text
English    57 characters  57 bytes
Ukrainian  63 characters 114 bytes
JSON       65 characters  65 bytes
```

This is only a hint, not a count: a tokenizer doesn't cut a text evenly. Before launch, count your **real** requests with the tokenizer of the model you've chosen. And don't use the tokenizer of one provider for the models of another: the error may be tens of percent.

## The window is shared

The **context window** is how many tokens the model can hold at once: the system prompt, tools, history, data, the reasoning and the answer. There's also a separate limit on the length of an answer, usually `max_tokens`. You set it, and it cuts the answer off **in the middle of a word**, without a warning in the text. The model doesn't know about it and doesn't try to finish in time.

- Need a short answer? Ask for it in words: "two or three sentences". `max_tokens` is a safety fuse, not a way to set the length.
- Set it with a margin: tokens that weren't written aren't paid for.

## A large window isn't a reason to fill it

Modern windows hold whole books. But:

- **you pay for everything** you send, and in a chat you send it again with every message;
- **a long input is read more slowly**, so the first word appears later;
- **attention is diluted.** The needed line is easier to miss among a hundred unneeded pages, especially in the middle. This is called *context rot*.

The best context is the smallest one in which there's everything necessary. With long documents, put them at the beginning and the question at the end: the model reads the question having already seen the text.

## Randomness

The choice of the next token is governed by **temperature**: at 0 the most likely token is nearly always taken, at higher values rarer ones appear as well. In the mathematics course you wrote this yourself. In practice:

- temperature 0 makes answers **steadier, but not the same each time**: calculations on graphics cards in batches differ in the last digits, and that's enough for another token to win;
- steady isn't right: a mistake will repeat steadily, too;
- some newer models don't accept `temperature` at all and answer with an error. You control them with instructions and with how much they think.

So don't write tests such as `assert answer == "..."`. Check properties: there's an order number, the category is one of five, the sum is right.

## Randomness as a tool

If a task has a single right answer, you can ask several times and take the most frequent one. This is called *self-consistency*. Disagreement is useful as well: if five answers are all different, it's better to give the question to a person. You'll write this in the next practice and see when it doesn't help.
