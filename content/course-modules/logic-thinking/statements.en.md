## What can be true or false

Logic works with **statements** (also called propositions): sentences that are either true or false.

| Sentence | A statement? | Why |
|---|---|---|
| 17 is a prime number. | yes | it's true |
| The array has 10 elements. | yes | true or false, once we know which array |
| 8 < 3 | yes | false statements are statements too |
| Close the connection! | no | a command |
| Is the server up? | no | a question |
| x > 5 | not yet | depends on x |

You don't have to *know* whether a statement is true. "There is life on Europa" is a statement, although nobody can tell its value today.

`x > 5` is an **open sentence**, or *predicate*. It becomes a statement when x gets a value, or when you say how many x you mean: "every x in the list is greater than 5". A function that returns a boolean is exactly that: a predicate waiting for its arguments.

## Two values, no third

Classical logic rests on two assumptions:

- **The law of the excluded middle:** every statement is true or false.
- **The law of non-contradiction:** no statement is both.

They sound trivial, but they are a design choice, and programming breaks it all the time. A checkbox that hasn't been answered, a `NULL` in a database, a request still in flight: each is a third state squeezed into a yes/no question. When a boolean feels awkward, check whether the thing you're describing really has two states.

```js
// Two states can't describe three situations
let isLoggedIn = false;          // …or we just haven't checked yet?

// Three situations, three values
let session = { status: "loading" };   // "loading" | "guest" | "user"
```

## Atomic and compound statements

An **atomic** statement contains no smaller statement: *the cart is empty*. A **compound** one is built from others with connecting words:

> The cart is not empty **and** the user is logged in **or** checks out as a guest.

The first skill in this course is to take such a sentence apart:

- E: the cart is empty
- L: the user is logged in
- G: the user checks out as a guest

and then to write how the parts are connected: `!E && (L || G)`. Notice the decision we had to make: the brackets. English gave no hint; common sense did. The next lecture is about moments when common sense isn't enough.

Good atoms are:

- **positive.** Name `active`, not `notInactive`. Negation belongs in the formula, where you can see it.
- **independent.** If one atom always follows from another, say so as a separate fact.
- **checkable.** "The user is happy" can't be evaluated. "The user gave 4 or 5 stars" can.

## Facts, claims and opinions

In daily work, the same sentence shape carries very different things:

| Sentence | What it is | What to do with it |
|---|---|---|
| The endpoint returned 500 at 14:02. | an observed fact | record it with its source |
| The database is overloaded. | a claim | ask what would show it's false |
| This code is ugly. | an opinion | ask for a criterion: too long? duplicated? |
| The page must load in 2 seconds. | a requirement | make it measurable: which page, which percentile |

Being careful about this is half of debugging. "The cache is broken" gets written in a ticket as if it were an observation, and three people spend a day on the cache. The observation was: "after I changed my name, the old name was still shown". The cache is one hypothesis about it.

## Truth depends on the context

"The list is sorted" may be true before the insert and false after it. In mathematics a statement keeps its value; in a program, statements are true **at a point in the execution**. We'll use this heavily in module 8, where a comment like

```js
// here: a[0..i) is sorted, and i <= a.length
```

is a statement that must be true every time execution reaches that line.

## Summary

- A statement is true or false; commands, questions and opinions aren't statements.
- A predicate becomes a statement when its variables get values.
- Split compound sentences into positive, independent, checkable atoms.
- Separate what you observed from what you concluded.
