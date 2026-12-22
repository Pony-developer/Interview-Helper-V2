## Who, what, where

> Ann, Bob and Cat each use one language (Go, Rust, Zig) and are on duty on one day (Monday, Tuesday, Wednesday). Ann doesn't use Go…

A logic grid puzzle has several categories with equally many items, and a one-to-one match between them. The clues exclude possibilities until exactly one is left. The solution comes without guessing, by nothing but elimination. It's a pure exercise in keeping facts, consequences and possibilities apart.

## The grid

Draw a table with one cell for each possible pair. Mark ✗ for "impossible" and ✓ for "certain".

Two rules do most of the work:

1. **A ✓ excludes the rest** of its row and column in that block. If Ann has Monday, nobody else has it, and Ann has no other day.
2. **Only one possibility left?** Then it's ✓. If Ann has neither Go nor Zig, she has Rust.

Rule 1 is "at most one", rule 2 "at least one". Together: exactly one.

3. **Transfer.** If Rust = Tuesday and Bob ≠ Tuesday, then Bob ≠ Rust. What's true of one name is true of the other.

The third rule is the one that beginners overlook. A match such as "the Rust programmer works on Tuesday" ties two items together before you know whose they are. Whatever excludes one, excludes the other.

## A walk-through

People: Ann, Bob, Cat. Languages: Go, Rust, Zig. Days: Mon, Tue, Wed.

1. Ann doesn't write Go, and she works on Monday.
2. The Rust programmer works on Tuesday.
3. Bob doesn't work on Tuesday.

- (1) Ann = Mon ✓. So Ann ≠ Tue, Wed; Bob, Cat ≠ Mon. Ann ≠ Go.
- (2) with Ann ≠ Tue: Ann ≠ Rust (transfer). So Ann = Zig (the only one left).
- (3) Bob ≠ Tue, and Monday is taken: Bob = Wed. So Cat = Tue.
- (2) Cat = Tue → Cat = Rust. Bob = Go.

Each step has a reason. When you play, try to say it aloud.

## Reading clues

| Clue | Meaning |
|---|---|
| "Ann or the tester came first." | one of the two, *and Ann isn't the tester* |
| "Of Ann and the Rust programmer, one has Monday and the other Tuesday." | two people, two days |
| "Bob came before the one with Zig." | Bob isn't last, Zig isn't first, *Bob doesn't have Zig* |
| "Neither Ann nor Bob has Go." | both ✗, so Cat has it |
| "The tester, who isn't Cat, …" | an additional fact in passing |

The half-hidden part is in italics. "Before" says three things. Collect everything a clue contains before you go to the next, and **come back to old clues**: clue 2 often gives something new only after clue 5.

## When you're stuck

1. Go through all clues again with today's knowledge.
2. Look for rows and columns with only two free cells.
3. Combine two clues that mention the same item.
4. As a last resort, **suppose**: put a ✓ on trial and see if it leads to a contradiction. If it does, it's ✗. That's a legitimate proof (reductio), not a guess, provided you remember where you started and take everything back. A copy helps.

## Similar tasks at work

- Which of four services caused which of four symptoms? Rows and columns; each observation excludes cells.
- Scheduling: who, when, which room.
- Compatibility: which version of the library with which version of the runtime.

It isn't the puzzle that matters but the habit: *write down what's excluded.* People remember what they've found out and forget what they've ruled out, and then test it a second time.

## Unique solutions

A fair puzzle has exactly one solution. (In this course, a program has checked all puzzles for that.) In reality there may be several: then a clue is missing, and you need another observation. Or none: then one of the "facts" is wrong. Both are useful results.

## Summary

- ✓ excludes the rest; the last possibility is ✓; what holds for one name holds for its partner.
- Clues contain more than they say: "before" also means "not the same".
- If you suppose something, mark where, and undo everything on a contradiction.
