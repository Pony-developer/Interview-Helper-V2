Many interviews contain a live task: you share the screen, get a small problem and fifteen minutes. This module has such tasks at three levels. Set a timer, and speak while you work, even when you're alone.

## What they're looking at

Rarely is it the finished code. They want to know:

1. Do you **ask** before you type?
2. Do you know **where** things belong: form, plug-in, rule, role?
3. Do you think of the **edge cases**: empty, zero, new, inactive, another user?
4. What do you do when it **doesn't work**?

## The first two minutes

Repeat the task in your own words, then ask three questions:

- *Where does it have to hold?* Only on the form, or for imports and the Web API too?
- *What if it's empty?* No account, no value, no owner.
- *Who may do it?* Everybody, or a role?

Even when the answers are obvious, the questions show that you've met production.

## While you work

- Start with the simplest version that works, and make it better. A working half beats a perfect idea.
- Say what you're doing: *"First I'll leave if the column wasn't sent."*
- Name things properly. `const account` costs the same as `const x`.
- When you're stuck, read the error aloud. It's surprising how often that's enough.
- Don't know a name? Say so: *"I'd look up the exact operator."* Nobody remembers them all.

## The last two minutes

Tell them what you'd do next: *a test for a contact without a company; a filter on the step, so that it doesn't run on every save; and in real life I'd use an Autonumber column here.* Naming a weakness yourself is worth more than having it found.

## What the levels mean

| Level | Expected |
| --- | --- |
| Junior | it works for the normal case; you can read an error |
| Middle | it works for the edge cases; you choose the right tool |
| Senior | you explain the trade-offs; it stays right in a year |

Ready? Three tasks per level. Don't look at the lectures before you've tried.
