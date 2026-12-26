The JSON is perfect, all the types match, and the amount is taken from another invoice. A schema protects against a failure of the program but not against a mistake.

## Four layers of checking

| Layer | Question | Who checks |
| --- | --- | --- |
| form | is it JSON with the right fields? | the provider and Pydantic |
| meaning | does the sum equal the total? is the end later than the beginning? | validators in your code |
| source | is it really written in the document? | a comparison with the text |
| world | does such an order exist? is it this customer's? | your database |

```python
from pydantic import BaseModel, ValidationError, model_validator

class Line(BaseModel):
    name: str
    price: float

class Invoice(BaseModel):
    lines: list[Line]
    total: float

    @model_validator(mode="after")
    def adds_up(self):
        real = sum(line.price for line in self.lines)
        if abs(real - self.total) > 0.005:
            raise ValueError(f"the lines add up to {real}, but the total is {self.total}")
        return self

answer = '{"lines": [{"name": "lamp", "price": 900}, {"name": "delivery", "price": 80}], "total": 1080}'
try:
    Invoice.model_validate_json(answer)
except ValidationError as error:
    print(error.errors()[0]["msg"])
```

```text
Value error, the lines add up to 980.0, but the total is 1080.0
```

This check doesn't know who's wrong: the model that misread a figure, or the shop that made a mistake in the invoice. In both cases a person should look.

## Ask for evidence

The most useful trick when extracting facts: for each value, demand an **exact quote** from the document.

```python
found = {"total": {"value": 980, "quote": "Total to pay: 980 UAH"}}
document = "Lamp 900 UAH, delivery 80 UAH. Total to pay: 980 UAH. Thank you!"
print(found["total"]["quote"] in document, str(found["total"]["value"]) in found["total"]["quote"])
```

```text
True True
```

Two cheap checks catch most inventions: **the quote is in the text**, and **the value is in the quote**. Compare leniently: a model may "fix" a double space, a line break or curly quotation marks, so bring both texts to the same form first. Quotes also help the user: they can click and see where it came from.

What this won't catch: a real quote that's about something else. "The total for last month: 980 UAH" contains the number as well.

## Leave a way out

Honesty has to be made possible:

- `null` for a missing value;
- a separate field such as `unclear: list[str]`, where the model writes what it doubts;
- a direct instruction: "If the document has two different totals, give neither and describe the problem".

Without this the model will choose the most plausible one and say nothing.

Asking for `confidence: 0.87` is tempting, but such a number is just more text: nobody has calibrated it. If you do want to use it, check on marked-up data whether answers with 0.9 are really right more often than those with 0.6.

## Repair

If a check has failed, show the model the problem and ask again, as in the chain of prompts. A few rules:

1. **Ask only about the fields that are wrong.** The confirmed ones don't change any more, otherwise you'll fix one and break another.
2. **Two or three attempts**, then a person. Repeats cost money, and a persistent mistake is a sign that the task or the document is unclear.
3. **Don't push the model towards the needed answer.** "The sum has to be 980" will make it adjust the lines. Say what doesn't match, not what you'd like to see.
4. **Count.** If 20% of the documents need repair, fix the prompt or the schema.

## A person in the loop

The aim isn't to automate 100% but to make the program know what it's sure of. "85% of invoices went through by themselves, 15% wait for a check with the doubtful field highlighted" is a great result. "100% went through, 4% of them with mistakes, and nobody knows which" is a disaster.
