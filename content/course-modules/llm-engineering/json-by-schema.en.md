A person reads text; a program needs fields. In the Python course you searched for JSON inside a friendly answer of a model. Today a provider can **guarantee** the form, and that code is needed much less often.

## Three levels of reliability

1. **A request in words**: "answer in JSON". It works nearly always, except when the model adds "Here's your JSON:" or forgets a quotation mark.
2. **JSON mode**, where a provider has one: the result is certainly JSON, but with any fields.
3. **Output by a schema** (*structured outputs*): the result fits your JSON Schema, with the right fields and types.

If the third level is available, use it.

## How it works

At each step the model gives probabilities for all the tokens. The provider crosses out those that would break the schema and chooses among the rest:

```python
def choose(scores, allowed):
    left = {token: p for token, p in scores.items() if token in allowed}
    total = sum(left.values())
    return {token: round(p / total, 2) for token, p in left.items()}

scores = {"Sure": 0.55, "refund": 0.24, "delivery": 0.16, "Refund": 0.05}
print("free:", max(scores, key=scores.get))
print("by the schema:", choose(scores, {"refund", "delivery", "other"}))
```

```text
free: Sure
by the schema: {'refund': 0.6, 'delivery': 0.4}
```

The model wanted to begin with "Sure", but it couldn't. Hence both the strength and the limit of this method: a wrong **form** is impossible, while a wrong **content** is as possible as before. If the right answer isn't in the schema at all, the model will have to choose a wrong one.

## In code

Describe the answer as a Pydantic model, and the SDK will make the schema and check the result:

```python
from typing import Literal
import anthropic
from pydantic import BaseModel, Field

class Ticket(BaseModel):
    summary: str = Field(description="What happened, one sentence")
    category: Literal["refund", "delivery", "product", "other"]
    order: str | None = Field(description="The order number as in the letter; null if there's none")

client = anthropic.Anthropic()
response = client.messages.parse(
    model="claude-opus-5-6",
    max_tokens=2000,
    messages=[{"role": "user", "content": "<letter>Order 1042 came broken!</letter>"}],
    output_format=Ticket,
)
if response.stop_reason != "end_turn":
    raise RuntimeError(f"no answer: {response.stop_reason}")
ticket = response.parsed_output
```

With OpenAI it's `client.responses.parse(..., text_format=Ticket)` and `response.output_parsed`. In the raw request you send the schema itself.

The stop reason has to be checked here as well: an answer cut off by `max_tokens` or a refusal doesn't fit the schema.

## How to design a schema

A schema is a part of the prompt: the model reads the names and descriptions.

- **Clear names.** `order_number` is better than `num`; the description explains what isn't obvious.
- **`Literal` instead of a free string** wherever there's a list. And always `other`: life is wider than your list.
- **`null` for what may be absent.** A required string without a way out is an order to invent.
- **Evidence before the conclusion.** Fields are usually written in the order of the schema: first the quotes and the reason, then the verdict.
- **Flat and small.** Twenty nested fields are worse than two requests with ten.
- **One meaning per field.** `date` of what: of the order, the delivery or the letter?

## The limits of schemas

Providers support a **part** of JSON Schema. A typical set of restrictions:

- every object needs `additionalProperties: false`, and often all the fields have to be in `required`;
- limits such as `minimum`, `maxLength` and `pattern` may be unsupported;
- dictionaries with arbitrary keys and recursion are unsupported or limited.

So a schema is changed before sending: optional fields become "a value or `null`", and limits move into the description. SDKs do part of this for you. In the practice you'll do it yourself, and then no error with the words "invalid schema" will surprise you. Limits still have to be checked after the answer, and Pydantic does this.

Besides, the first request with a new schema is slower: the provider prepares it and keeps it for some time. So don't generate a unique schema for each request.
