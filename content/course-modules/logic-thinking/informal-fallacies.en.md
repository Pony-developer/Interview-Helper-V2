## Wrong by content

**Informal** fallacies have an acceptable form, but the premises are irrelevant, hidden or unfair. They're harder to spot, because you need to understand what is being said. This isn't a list for winning arguments. It's a list for checking your own first.

## Beside the point

**Ad hominem**: against the person and not the argument.
> "He's been here for only three months, what does he know about our architecture?"

Whether the objection is right doesn't depend on who raises it. (Experience can be relevant when you must *trust* a statement you can't check. It's never an answer to a reason you *can* check.)

**Appeal to authority**
> "Google does it this way."

An expert's opinion is evidence, if they're an expert in *this* field, in *this* situation. Google has other problems than you. Ask for the reason behind the authority.

**Appeal to tradition / to novelty**
> "We've always done it like this." / "That's outdated, nobody does that any more."

Age is neither for nor against. The useful question: *what was the reason at that time, and does it still hold?*

**Appeal to popularity**
> "It has 50,000 stars."

It says something about the community and the support, but not about whether it fits your problem.

**Tu quoque** ("you too")
> "You want tests from me? Your module has none!"

Perhaps so. Both need tests.

## Distorted

**Straw man**: attacking a caricature.
> "Could we write down the main decisions?" – "We can't document every single line!"

Nobody asked for that. The remedy is its opposite, the **steel man**: put the other position in its strongest form, until the other person says "yes, exactly". Then criticise. It's more work, and it's the only criticism that counts.

**False dilemma**: only two options.
> "Either we rewrite it, or we'll never be able to change it."

Ask for the third: improve it step by step, isolate the bad part, do nothing for now. As a disjunctive syllogism, it's *valid*. The premise "A or B" is false.

**Slippery slope**
> "If we allow one exception to the style guide, soon nobody will follow any rule."

A chain of implications, each only "possible". Multiply: 0.5 · 0.5 · 0.5 · 0.5 ≈ 6%. A real slope needs a reason for each step.

**Moving the goalposts**
> "Show me a benchmark." – "Here." – "But not with real data." – "Here." – "But not on our hardware."

Agree *beforehand* what would convince you.

**No true Scotsman**
> "Agile works everywhere." – "It didn't in our company." – "Then it wasn't real agile."

The claim is protected from every counterexample, and so it says nothing any more.

## Not supported

**Begging the question** (circular)
> "This is the best practice, because experts recommend it. You can tell the experts by the fact that they follow best practices."

**Hasty generalisation**
> "I tried TypeScript once, it only gets in the way."

A sample of one.

**Appeal to ignorance**
> "Nobody has reported a security problem, so it's safe."

The absence of evidence is evidence only **if somebody looked and would have found something**. Has anyone looked?

**Shifting the burden of proof**
> "Prove to me that microservices *won't* help."

Whoever claims has to show.

**Anecdote against statistics**
> "My grandfather never made backups, and nothing ever happened."

**Sunk cost**
> "We've already put eight months into it, we can't stop now."

The eight months are gone in either case. Only the future counts: from today on, what does it cost to go on, what does it bring, what would the alternative cost? *If somebody gave you this project today as a present, would you take it?*

**Middle ground**
> "One wants 2 replicas, the other 8, so let's take 5."

The truth has no obligation to lie in the middle.

## In a conversation

Naming a fallacy seldom helps. Ask a question that repairs the argument instead:

| You hear | You ask |
|---|---|
| "Netflix does it" | "Which problem did they solve with it? Do we have it?" |
| "either … or" | "What would a third way look like?" |
| "that's never worked" | "What was different then?" |
| "everyone knows" | "Where could I read about it?" |
| "we've already invested so much" | "If we started today, what would we choose?" |

And if someone catches *you*: "you're right, that doesn't follow. Let me find a better reason." You'll rarely gain so much respect with one sentence.

## Summary

- Is it relevant? Is it fair to the other side? Is it supported?
- Build the steel man before you attack.
- The past is paid for. Compare the options from today.
- Questions repair more arguments than Latin does.
