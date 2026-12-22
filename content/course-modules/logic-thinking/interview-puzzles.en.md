## Why do they ask this?

Pure brain-teasers ("why are manhole covers round?") have become rare in interviews; the companies that made them famous found that they predict nothing about work. What's still common are tasks that show **how you think**: a puzzle with a clear structure, an estimate, an open problem. What's assessed isn't the result but the way: do you ask questions, do you try small cases, do you notice contradictions, can others follow you?

Here are the most important types, each with its key idea. If you know the ideas, new variants are no longer a surprise.

## Weigh and measure: count the outcomes

> 8 balls, one is heavier. How many weighings?

Three outcomes per weighing: 3² = 9 ≥ 8, so two are enough. 3 against 3; then 1 against 1 out of the suspicious three (or the remaining two).

*Key idea:* divide so that every outcome leaves equally much.

## Eggs and floors: balance the worst case

> 100 floors, two eggs. From which floor does an egg break? As few drops as possible in the worst case.

With one egg you have to go up floor by floor. With two: the first jumps, the second walks. Fixed jumps of 10 give 19 in the worst case (10, 20, …, 100, then 91–99). Better: make the jumps **shorter each time**, because one drop has already been used: 14, 13, 12, … With x drops you reach x + (x − 1) + … + 1 = x(x + 1)/2 ≥ 100 → x = **14**.

*Key idea:* make all cases equally bad.

## Bridge and torch: let the slow ones go together

> Four people cross a bridge in 1, 2, 7 and 10 minutes. Two at most, one torch, the slower one sets the pace.

The obvious way (the fastest accompanies everybody): 2 + 1 + 7 + 1 + 10 = 21. Better: 1 and 2 cross (2), 1 returns (1), **7 and 10 cross** (10), 2 returns (2), 1 and 2 cross (2): **17**.

*Key idea:* question the "obvious" greedy strategy. Which cost can be hidden behind another one?

## Hats: what does the other's silence tell me?

> Three people in a row; each sees those in front of them. There are 3 black and 2 white hats, one on each head. The last says: "I don't know my colour." The middle one: "I don't either." The first says: "Mine is black." Why?

The last one sees two hats. If both were white, they'd know (black). So: *not both white*. The middle one knows that. If they saw white in front, theirs would have to be black, and they'd know. They don't, so the first hat is black.

*Key idea:* a statement of not knowing is information. Put yourself in the other's place.

## Bulbs and toggles: which property decides?

> 100 closed lockers. Person k changes the state of each k-th locker, for k = 1 … 100. Which are open at the end?

Locker n is changed once for each divisor of n. Divisors come in pairs (a · b = n), except when a = b. So only **square numbers** have an odd number: 1, 4, 9, …, 100. Ten lockers.

*Key idea:* small cases (try 10 lockers), then the reason behind the pattern.

## Two ropes: more information than it seems

> Two ropes each burn for 60 minutes, but unevenly. Measure 45 minutes.

Light the first at **both** ends and the second at one. After 30 minutes, the first is gone. Now light the second at its other end: its remaining 30 minutes burn in 15.

*Key idea:* what's certain despite the irregularity? (The total time.)

## Two trains and a fly

> Two trains approach each other at 50 km/h each, 100 km apart. A fly flies to and fro between them at 75 km/h until they meet. How far does it fly?

Don't add up the infinite series. They meet after 1 hour. The fly flies **75 km**.

*Key idea:* look for the quantity that's easy to calculate and determines everything.

## Prisoners, 100 boxes and the like

Famous hard puzzles ("100 prisoners and 100 boxes") are rarely asked, as you either know them or don't. If you do get such a one: say honestly that you know it, or work on a small version (2 prisoners, 4 prisoners) aloud.

## What if you know the answer already?

Say so. "I know this one. Shall I explain why it works, or would you like to give me another?" Honesty scores more than an acted flash of inspiration, and interviewers usually notice it anyway.

## Summary

| Type | Question to ask yourself |
|---|---|
| weighing, guessing | How many outcomes does each step have? |
| worst case | Can I make all cases equally bad? |
| crossing, scheduling | Which costs can overlap? |
| hats, islanders | What does the other one know, and what does silence say? |
| toggles, divisors | How often does it change: even or odd? |
| infinite movement | Which simple quantity is enough? |
