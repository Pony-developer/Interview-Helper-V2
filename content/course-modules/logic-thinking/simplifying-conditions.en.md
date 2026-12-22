## De Morgan: how to negate

Almost every wrong condition with a "not" breaks one of two laws:

- ¬(p ∧ q) ≡ ¬p ∨ ¬q: "not both" means at least one is missing
- ¬(p ∨ q) ≡ ¬p ∧ ¬q: "neither" means both are missing

**Moving a negation through a bracket flips the connective.** In full, for any depth:

1. swap `&&` and `||`;
2. negate every atom;
3. keep the grouping: write the brackets first.

```js
// access allowed
const allowed = isOwner || (isEditor && !isLocked);

// access denied
const denied = !isOwner && (!isEditor || isLocked);
```

Comparisons have their own negations:

| Condition | Negation |
|---|---|
| a === b | a !== b |
| a < b | a >= b |
| a > b | a <= b |
| 1 <= x && x <= 9 | x < 1 \|\| x > 9 |

(One exception in real code: with `NaN`, `a < b` and `a >= b` are both false. For numbers that may be `NaN`, `!(a < b)` and `a >= b` differ.)

## Back to the first bug

```js
if (!user.isActive || !user.isBanned) showProfile(user);
```

Intended: not (inactive or banned). De Morgan: active **and** not banned.

```js
if (user.isActive && !user.isBanned) showProfile(user);
```

Ask of the first version: *when is it false?* An "or" is false only when both parts are, so only for a user who is active and banned. Everybody else is shown, including all the inactive ones. That one question exposes the bug faster than reading the condition five times.

## Remove negations from names

`if (!isNotReady)` costs two flips in your head. `if (!disableCache)`, one flip and a doubt. Give flags positive names and let the formula hold the negation:

| Instead of | Use |
|---|---|
| `isNotValid` | `isValid` |
| `disableLogging = false` | `logging = true` |
| `if (!noResults) … else …` | `if (hasResults) … else …` |

If an `if` has an `else`, put the positive case first; there's then no negation to read at all.

## Give parts of the condition a name

```js
if ((user.role === "admin" || user.id === post.authorId) && !post.locked && Date.now() - post.createdAt < 864e5) …
```

Nothing here can be simplified by law, and it's still unreadable. The remedy is names:

```js
const canModerate = user.role === "admin" || user.id === post.authorId;
const isFresh = Date.now() - post.createdAt < DAY;

if (canModerate && !post.locked && isFresh) …
```

Now each name can be checked on its own, and the final line reads like the requirement.

## Booleans don't need `if`

| Long | Short |
|---|---|
| `if (c) return true; else return false;` | `return c;` |
| `c ? false : true` | `!c` |
| `if (c === true)` | `if (c)` |
| `c ? true : d` | `c \|\| d` |
| `c ? d : false` | `c && d` |

The last two are the definitions of or and and in "if" form. They help to untangle nested ternaries.

## A checklist for simplifying

1. **Name the atoms** with letters. Same expression, same letter; `x >= 5` and `x < 5` are p and ¬p.
2. **Push negations inwards** with De Morgan until they stand at atoms.
3. **Look for repetition**: factor out, absorb.
4. **Look for p with ¬p**: something disappears.
5. **Verify** old against new for all combinations.
6. **Give names back**, and choose the form that's easiest to read. The shortest isn't always the clearest.

Example: `!(a < 5 || !m) && (m || k)` with p for `a >= 5`:

- ¬(¬p ∨ ¬m) ∧ (m ∨ k)
- (p ∧ m) ∧ (m ∨ k)
- p ∧ (m ∧ (m ∨ k))
- p ∧ m (absorption)

`a >= 5 && m`. The flag k was never important, and that's worth a question to the author: *did you know that k has no effect here?*

## Summary

- Negating a bracket flips `&&`/`||` and negates every part.
- Positive names, positive case first.
- After you simplify, check all combinations and ask why the dead part was there.
