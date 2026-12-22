## When to stop looking for something better

You've found an algorithm with n log n steps. Is it worth looking for n? A **lower bound** answers this: *no* method, not even one not yet invented, can do it in fewer than so many steps. It's a statement about all algorithms at once, and it can be surprisingly easy to prove.

## You have to look

> Find the largest element of an unsorted list: at least n − 1 comparisons.

Each element except the winner must have lost at least one comparison. Otherwise it might be the largest, and you wouldn't know. One comparison makes only one loser. n − 1 losers → n − 1 comparisons.

> Finding a value in an unsorted list needs up to n looks.

If you've left one place out, the value could be there. An adversary would put it exactly there.

This way of thinking is the **adversary argument**: imagine an opponent who answers your questions and doesn't decide on the input in advance, but always gives the least useful answer that's still consistent. How long can they keep you in doubt?

## Counting answers

A question with two possible answers cuts the possibilities in half at best. With k yes/no questions you can tell apart at most **2ᵏ** cases.

> Guess a number from 1 to 1000. How many yes/no questions do you need in the worst case?

2⁹ = 512 < 1000 ≤ 1024 = 2¹⁰. So 10; and halving manages it in 10. The bound is reached, and the search for something better is over.

> **Sorting by comparisons.** There are n! possible orders. Each comparison has two outcomes. So you need at least log₂(n!) ≈ n log₂ n comparisons.

That's why merge sort can't be beaten in principle. *Except* by algorithms that do something other than comparing: counting sort looks at the values themselves. A lower bound applies only to the rules under which it was proved. Whoever "breaks" it has changed the rules.

> **Weighing.** 9 coins, one of them is lighter. A balance has *three* outcomes: left, right, equal. k weighings tell apart 3ᵏ cases. For 9 coins: 2.

And it also tells you **how**: 3 against 3, so that each outcome leaves a third. If you weigh 4 against 4, then in the bad case 4 are left, and one weighing can't separate 4 cases.

The rule for good questions: *choose the one whose answers are equally probable.* It's the basis of binary search, of decision trees, and of good debugging: a test which you already know the answer to teaches you nothing.

## In a system

Lower bounds aren't only about algorithms:

- **Speed of light.** Kyiv–New York is about 7,500 km. In glass, light covers 200,000 km per second, so there and back takes at least 75 ms. No optimisation of the server helps. The only cure is to be closer (CDN) or to ask less often.
- **Amdahl's law.** If 10% of the work can't be parallelised, then you never get faster than 10 times, not even with a thousand machines.
- **Network.** To send 1 GB over 100 Mbit/s takes at least 80 seconds.
- **The longest chain** of dependent tasks limits the project, whatever the number of people.

Compute the bound *before* you optimise. If you need 200 ms, the bound is 150 and you're at 180, there's little left to gain. If the bound is 2 and you're at 180, look for the waste.

## Hard problems

For some problems (the best round trip, the best timetable, satisfiability of a formula) nobody knows a fast algorithm, and there are strong reasons to believe that none exists. They're called **NP-hard**. A solution can be checked quickly, but finding one seems to require trying a huge number.

Recognising such a problem is useful. You stop looking for a perfect fast solution and choose consciously:

- small input? try everything, cleverly;
- a special case? many are easy;
- an approximation with a guarantee;
- a ready-made solver (next module);
- a different question: do we really need the *best* timetable, or one without conflicts?

## Summary

- A lower bound speaks about all methods. When you reach it, stop.
- k questions with two answers tell apart at most 2ᵏ cases; with a balance, 3ᵏ.
- Ask questions whose answers are equally likely.
- Know the physical limits before optimising.
