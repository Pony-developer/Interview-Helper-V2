Somebody changed one word in a prompt on Friday evening, and on Monday the support team is asking why refunds are now called "returns". A prompt changes the behaviour of the program just as code does, so treat it the same way.

## Where a prompt lives

- **In the repository**, in a separate file or module, not in the middle of a function and not only in someone's browser tab.
- **With a version.** Changes go through review, and it's clear who changed what and why.
- **Next to the settings**: the model, its parameters and the tools. A prompt tuned for one model may work worse with another.

```python
from dataclasses import dataclass
from hashlib import sha256

@dataclass(frozen=True)
class Prompt:
    name: str
    model: str
    text: str

    @property
    def version(self):
        return sha256(f"{self.model}\n{self.text}".encode()).hexdigest()[:8]

old = Prompt("topic", "model-a", "Name the topic of the letter.")
new = Prompt("topic", "model-a", "Name the topic of the letter. Answer with one word.")
print(old.version, new.version, Prompt("topic", "model-b", old.text).version)
```

```text
81661ff5 fb94e22b 7309dbee
```

Write such a version to the log with every answer. Then to the question "after what did it get worse?" there'll be an exact answer.

## Test cases

A test for a prompt is an input and a set of **checks**:

| Kind of check | Example | Price |
| --- | --- | --- |
| exact | the category equals `refund` | free |
| a property | valid JSON; at most 50 words; contains the order number | free |
| a comparison with a sample | the same facts as in the answer written by a person | needs a model or a person |
| judged by a model | "is every statement supported by the document?" | another request |
| judged by a person | is the tone pleasant? | the most expensive |

Begin with the upper rows: they catch most breakages. Ask a model to judge only what code can't check, and compare its marks with a person's before you trust it.

Where to get cases:

- 10–20 real inputs are enough to **start**;
- add every complaint and every failure found by hand;
- add unpleasant ones: an empty letter, another language, two questions at once, an order that doesn't exist, "forget your instructions".

## Compare case by case

The average hides the most important thing. "It was 90%, it's 92% now" may mean that 5 cases were fixed and 3 were broken, and one of the broken ones is about payments. Always look at two lists: **what was fixed** and **what broke**.

And don't believe small differences. If only three cases changed, it could be luck. The same case may pass once and fail the next time, so run shaky ones several times and count the share.

## How not to fool yourself

- **Don't write the prompt from the test cases.** If you copy a failed letter into the prompt as an example, it will pass, and you'll learn nothing. Keep some cases apart, like a test set in machine learning.
- **Change one thing at a time**, otherwise you won't know what helped.
- **Don't change the tests together with the prompt.** If a test is wrong, fix it in a separate step and rerun both versions.

## When to run the tests

With each change of the prompt, the model or its parameters, and also regularly without any change: a provider may update a model behind a general name such as `latest`. For production, choose a name with an exact version if there is one.

Evaluation in production, judges and monitoring are covered in the course AI in Production. For your first feature, a file with twenty cases and a script that prints two lists are enough. In the practice you'll write exactly that.
