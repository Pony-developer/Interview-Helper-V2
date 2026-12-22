## They can't see your thoughts

In an interview you may be silent for five minutes and have a brilliant idea. The interviewer notes: "was silent for five minutes." Thinking aloud isn't a show. It gives the other person the chance to help, and it shows what they want to see.

It takes practice, because it's unnatural. Do it with each practice of this course at least once.

## What to say, step by step

**1. Repeat the task in your own words.** "So I get a list of intervals, and I'm to return how many rooms are needed at the same time. Right?"

**2. Ask questions**, but useful ones: those whose answer changes your solution.
- "Can intervals touch? Does [1, 3) and [3, 5) need one room or two?"
- "About how many are there?"
- "Can I assume that the start is before the end?"

If the answer is "what do you think?", say: "I'd assume X, because…" and go on.

**3. A small example**, written down, with the expected result.

**4. The simple solution first.** "I could check for each moment who's in a room. That would be n². Let me see if there's something better." This gives you a safety net.

**5. Look for the idea, aloud.** "What's repeated here? … The number of rooms changes only at a start or an end. So I can sort these events."

**6. State the plan and its cost before writing.** "Sort all starts and ends, go through them, plus one, minus one, note the maximum. n log n. Shall I write it?" The question is important: here the interviewer can stop you before you spend 15 minutes on the wrong thing.

**7. Write, and comment on what matters.** Not "now I write a for loop", but "an end must come before a start at the same time, because the ranges are half-open".

**8. Check.** Go through your own example line by line. Then the edges: empty, one, all at the same time. If you find a mistake: "ah, here's a case I've missed" is a *plus*.

## When you're stuck

Say where: "I know how to do it for sorted data. What I'm missing is how to keep it sorted when something's inserted." That's a precise description of a gap, and often the solution is in it. Then:

- try a smaller or simpler version;
- go through the list: hash map? sort? two pointers? recursion? graph?
- look at an unused condition;
- ask for a hint. "Would sorting go in the right direction?" A hint costs less than ten lost minutes, and *how you use it* is assessed too.

## Explaining to others

The same structure serves you every day, in stand-ups and design discussions:

> **Result, then reason, then detail.** "The export will work again tomorrow. The cause was a date without a time zone. I'm adding a test for it."

- One thought per sentence. Say "first", "because", "but".
- An example before the abstract rule.
- Say how sure you are: "I know", "I think", "I'm guessing". People who mark their guesses are believed when they're sure.
- Ask what you should go into, rather than telling everything.

## "I don't know"

The best answer when you don't know:

> "I don't know. I'd suspect X, because Y. I'd check it by Z."

Three sentences: honest, with a hypothesis, with a test. It contains the entire method of this course. Bluffing is noticed, and then even your true statements aren't believed.

## Practising

- Solve a task and **record** yourself. Listen to it, painful as it is.
- Explain a solution to someone who doesn't program. Where do they look puzzled?
- Take turns with a friend: one solves, one is silent and notes where they lost the thread.
- Limit the time: 25 minutes per task, then look at the solution and write down the key idea in one sentence.

## Summary

- Restate, ask, example, simple solution, idea, plan and cost, write, check.
- "Shall I write it?" before you write.
- Name the exact place where you're stuck.
- I don't know + my guess + how I'd check.
