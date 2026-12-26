This is the heart of an interview for an AI engineer. The questions seem simple, but in the answers they look for traces of real work: numbers, failures, checks.

## How a model works

**What does a language model do?** It predicts the next token from the previous ones, again and again. Everything else — an answer, code, a call of a tool — is a text created in this way.

**What do temperature and top-p change?** Temperature makes the distribution sharper or flatter: close to 0, almost always the most probable token. Top-p cuts off the unlikely tail. For extraction of data you need a low one, for ideas a higher one. Mention that some new models don't let you change them at all.

**Does temperature 0 guarantee the same answer?** No. Calculations on graphics cards in batches give tiny differences, and the provider updates the model. So tests are based on properties of an answer and not on an exact match.

**Why does a model hallucinate?** It was trained to continue plausibly and not to say "I don't know". What helps: give it sources and require quotations, allow it to refuse, check facts with code, and measure the share of invented answers. It can't be reduced to zero, so think over what a mistake costs.

**What's a context window, and why not put everything in it?** It's how many tokens the model sees at once. A long context costs more, slows down the first token, and what's in the middle is used worse. It's better to choose what's needed.

```python
def chat_cost(turns, message=100, answer=300, system=1500, price_in=3.0, price_out=15.0, cached=None):
    """Dollars for 1,000 conversations. Prices are for a million tokens; cached is the price of what has already been sent."""
    total, history = 0.0, 0
    for turn in range(turns):
        old, new = (history + system, message) if turn else (0, system + message)
        total += (old * (cached or price_in) + new * price_in + answer * price_out) / 1e6
        history += message + answer
    return total * 1000

for turns in (1, 10, 30):
    print(f"{turns:2} turns: ${chat_cost(turns):7.2f}, with a cache ${chat_cost(turns, cached=0.3):7.2f}")
```

```text
 1 turns: $   9.30, with a cache $   9.30
10 turns: $ 147.00, with a cache $  61.95
30 turns: $ 801.00, with a cache $ 213.75
```

**Why does the tenth message cost more than the first?** The model doesn't remember anything: the whole history is sent every time. So long conversations are shortened and their beginning is cached. The prices here are an example; at an interview say "about three dollars for a million input ones", and not from memory as a fact.

## How to make it better

**A prompt, RAG, or fine-tuning?** Begin with a prompt and examples: it's a matter of hours. If **knowledge** is lacking, or it changes, use RAG. If **behaviour** is lacking — a style, a form, a narrow classification — and there are at least hundreds of examples, fine-tune. They can be combined.

**What makes a prompt good?** The role and the aim, the context, the rules with their reasons, a couple of examples, a form of the answer, what to do in case of doubt. And the main thing: it's changed only together with a check on a set of cases.

**How do you get reliable JSON?** Use the provider's mode with a schema, and check it with Pydantic all the same: a schema guarantees the form and not the truth. In case of an error, retry once with its text, then use a spare way.

## How do you know it's good?

This question distinguishes candidates best of all. A strong answer has four parts:

1. **A set of cases** from real questions, 50–200 to begin with, difficult and forbidden ones included.
2. **Checks by code** wherever possible: the form, numbers, quotations.
3. **A model as a judge** for the rest, with a clear scale, itself compared with people's marks.
4. **After the release**: ratings, complaints, a share of conversations read by people, an A/B test.

The phrase "we looked at several examples, and it became better" is the most expensive phrase at this interview.

## Safety

**What's prompt injection?** Foreign text (a letter, a page, a document) contains instructions, and the model obeys them. It can't be solved by a prompt alone. Limit the rights: tools with the user's permissions, confirmation of dangerous actions, no secrets in the prompt, checks of the output.
