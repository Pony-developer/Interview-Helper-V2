"A person confirms everything important" sounds reliable. But if the agent asks forty times a day, by the evening the person presses "yes" without reading. A confirmation works only if it's designed no less carefully than the agent.

## What to ask about

Ask yourself two questions: is it easy to undo, and who'll be hurt by a mistake?

- **It can be undone, only we'll notice** (a draft, a file in one's own folder): don't ask, but show it in the journal.
- **It can be undone, others will notice** (a changed event in a common calendar): do it and inform at once, with a button "undo".
- **It can't be undone** (a payment, a letter, a deletion): ask beforehand.

The fewer questions, the more attention each one gets. Watch the share of refusals: if a person has agreed 200 times out of 200, either they aren't reading or there's no need to ask about this.

## What to show

A card must let a person decide **in ten seconds, without opening anything else**:

> **Send a letter?**
> To: `band@example.com` (outside the company)
> Text: "Good afternoon! We confirm the 7th of May, 9,000 UAH…"
> Why: the client agreed to the price in the letter of 3 May

- The facts for the card are taken by code **from the arguments of the call**, not from the words of the model. Otherwise a deceived agent will write "a harmless note", and the letter will contain the list of guests.
- What's unusual is highlighted: a new recipient, a sum above average, the text of a stranger.
- There are more answers than "yes" and "no": **correct** the arguments, and **refuse with an explanation**, which goes to the agent as the result of the call.

## The pause may be long

A person will answer in a minute or on Monday. No process waits for that long. So the action is written to the database, and the run stops. When the answer comes, the run is continued from the journal, as you did in the second module.

What to watch out for during such a pause:

1. **Exactly what was approved is carried out.** If the arguments have changed even by a letter, a new approval is needed.
2. **The approval ages.** An agreement to buy tickets at Tuesday's price isn't valid on Friday.
3. **Once.** The button was pressed twice, and the letter was sent once.
4. **The world has changed.** Before the action check again: is the hall still free?
5. **Not everyone may approve.** Payments above a limit are approved by the head, and nobody approves their own.

## The agent asks itself

Apart from questions "may I?", there are questions "how is it better?". Give the agent a tool `ask_user(question, options)` and explain in the prompt when to use it: if the answer changes the result and can't be found out independently. A good question contains options and a recommendation: "The Green hall is dearer but nearer. Shall I take it, or the Attic for 3,000? I recommend the Green one".

And the other way round: teach it to **collect** questions. Three questions in one message are better than three interruptions.

## The degree of independence is a slider

You don't have to choose at once between "does everything itself" and "asks about everything":

1. **It suggests**: the agent prepares, the person does.
2. **It does it after confirmation.**
3. **It does it itself and reports**, and dangerous things need confirmation.
4. **It works independently**, and a person looks through a sample.

Start at the first or second level and go up **separately for every kind of action**, when the statistics show that people almost never correct the agent. And be ready to go back down.

## Who's responsible

"The agent did it" isn't an answer to a client. For each action there's a person or a team in whose name it was done, and they need the means for that: to see what's happening, to stop it, to undo it. If nobody wants to be responsible for the actions of an agent, it's too early to launch it.
