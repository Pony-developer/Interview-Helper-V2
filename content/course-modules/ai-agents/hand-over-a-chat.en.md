In the support of an agency three agents work: a general one, one for bookings and one for payments. Each has its own instructions and tools. Write a desk that passes the conversation between them and doesn't let them throw the customer back and forth.

`model(agent, messages, tools)` returns one of three things:

- `{"text": "…"}`: an answer to the customer;
- `{"call": "name", "args": {…}}`: a call of a tool;
- `{"handoff": "name", "note": "…"}`: pass the conversation to another agent.

`messages` is a list of pairs `(who, text)`. The whole history is common, so the customer doesn't repeat anything. `tools` are the sorted names of the tools of **this** agent only.

`Desk.say(text)` adds `("customer", text)` and returns the answer:

1. ask the model of the active agent;
2. `text`: add `(agent, text)` to the history and return it. The active agent **stays** for the next message of the customer;
3. `call`: if the agent has such a tool, add `("tool", result)`, otherwise `("tool", "billing has no tool book")`: rights don't pass over together with the conversation. An exception of a tool gives `("tool", "error: …")`. Go to point 1;
4. `handoff`: allowed only to those in `agent.can_pass_to`; otherwise add `("tool", "booking can't pass to boss")` and go to point 1. If the receiver has **already been active** during this message of the customer, it's a game of ping-pong: call a person. Otherwise add `("note", "general -> billing: note")`, change the active one and go to point 1;
5. after `STEPS` requests to the model for one message call a person as well.

To call a person means: set `self.human = True`, add `("desk", HUMAN)` and return `HUMAN`. After that `say` only adds the customer's message to the history and returns `HUMAN` without asking the model: the conversation is now led by a person.

## Expected output

```text
--- a handover
> How much money do I have?
< You have 2000 UAH.
> Pay 900 for the light
< Done.
('customer', 'How much money do I have?')
('note', 'general -> billing: asks about the balance')
('tool', '2000 UAH')
('billing', 'You have 2000 UAH.')
('customer', 'Pay 900 for the light')
('tool', 'paid 900')
('billing', 'Done.')
the agents and their tools: [('general', [], 1), ('billing', ['balance', 'pay'], 2)] | paid: [900]
--- other people's rights
> Book the Attic and pay
< The Attic is yours.
['booking has no tool pay', "booking can't pass to boss", 'Attic is booked'] | paid: [900]
--- ping-pong
> Give me my money back
< I'm passing you to a colleague, they'll answer here.
> Hello?
< I'm passing you to a colleague, they'll answer here.
('customer', 'Hello?') | requests to the model: 2
--- in circles
> Pay 9000
< I'm passing you to a colleague, they'll answer here.
[('tool', 'error: over the limit of 5000'), ('tool', 'error: over the limit of 5000')] | requests to the model: 6 | a person is needed: True
--- returning later is fine
> A hall, please
< Which date?
> And when do you open?
< We open at nine.
active: general
```
