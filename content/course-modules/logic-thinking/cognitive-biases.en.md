## Bugs in the hardware

Fallacies are mistakes in arguments. **Biases** are systematic tendencies of our thinking; they happen before we argue. They come from shortcuts that work well in most situations. You can't switch them off, and knowing about them helps surprisingly little. What helps is to change the **process** so that they do less harm.

## When searching

**Confirmation bias.** We look for what supports our idea, and interpret the rest to fit.
*In code:* you suspect the cache, and see signs of the cache everywhere.
*Against it:* write down what would refute you, and look for that first. Ask someone to argue against it.

**Anchoring.** The first number stays in your head.
*In code:* "That's three days, isn't it?" Every estimate after that lies near three.
*Against it:* estimate separately and in writing, then show all at the same time (that's what planning poker is for).

**Availability.** What comes to mind easily seems frequent.
*In code:* after last week's memory leak, everybody suspects a memory leak.
*Against it:* count. Which causes did our last 30 incidents have?

**Streetlight effect.** We look where it's easy to look, and not where the key was lost.
*In code:* the graphs we have are studied for hours. The component without monitoring isn't mentioned.
*Against it:* ask first what you'd *need* to see. Then see whether you have it.

## When judging

**Hindsight bias.** Afterwards everything was obvious.
*In code:* "How could anyone overlook that?" You know the ending, they didn't.
*Against it:* in the incident review, write down what people knew *at that time*. And keep a decision journal: what do I expect, and why?

**Outcome bias.** Judging a decision by its result.
Deploying on Friday without tests went well. It was still a bad decision. A careful decision can end badly. *Judge the process by what was known; judge luck separately.*

**The curse of knowledge.** Once you know something, you can't imagine not knowing it.
*In code:* the README that's clear to everybody who wrote the project.
*Against it:* watch a new colleague follow it, and say nothing.

**Dunning–Kruger, carefully.** People with little knowledge of a field tend to overestimate themselves, since they don't know what there is to know. (The effect is smaller than the famous picture suggests.) It concerns *all of us*, in fields that aren't ours: databases, law, other people's work. "How hard can it be?" is the warning light.

**Fundamental attribution error.** With others we see character, with ourselves circumstances.
*"He's careless"* against *"I had no time"*.
*Against it:* assume a reasonable person with other information. Ask: "What was the reason for that?"

## When deciding

**Loss aversion.** Losses hurt about twice as much as equal gains please. That's why we keep features nobody uses.
*Against it:* turn the question round. If we didn't have it, would we build it?

**Status quo bias.** Doing nothing doesn't feel like a decision. It is one, with costs of its own.
*Against it:* list "change nothing" as an option with pros and cons, like the others.

**The IKEA effect / not invented here.** We overvalue what we've built ourselves.

**Planning fallacy.** See module 14: the outside view.

**Groupthink.** Nobody contradicts, everyone believes they're the only one in doubt.
*Against it:* write down opinions **before** the discussion. The most senior person speaks last. Appoint someone to disagree.

**Law of the instrument.** "If all you have is a hammer, everything looks like a nail."
*Against it:* name two other ways before you use your favourite.

## Measures that work

Good intentions don't. These do:

| Measure | Works against |
|---|---|
| writing down predictions with a probability | hindsight, overconfidence |
| checklists for things that are done under pressure | forgetting, availability |
| separate estimates, then compare | anchoring, groupthink |
| a second pair of eyes (review) | confirmation, blindness to one's own mistakes |
| criteria fixed before the choice | moving the goalposts, liking |
| random comparison (A/B) | almost everything |
| sleep on it, if it's big and can't be undone | mood |

Each of them is a small piece of process that thinks for you when you can't.

## The bias blind spot

While you were reading, you probably thought of colleagues. That's the last bias on the list: we notice them easily in others, hardly in ourselves. A practical consequence: *ask others to check your thinking, and treat it as a service and not as an attack.* That's what a code review is.

## Summary

- Biases can't be thought away; build processes that catch them.
- Write it down before: predictions, estimates, criteria.
- Judge decisions by what was known, not by how they turned out.
- You have them too.
