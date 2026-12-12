A ticket says *"saving fails sometimes"*. Before you change a single line, you need to **see it fail**. A bug you can reproduce is half fixed; a bug you can't is a guess.

In this module the code is broken, and you don't repair it. Your answer is the **reproduction**: the shortest list of commands that makes the bug visible. The checks look at what your last command produced.

## A good reproduction

- **is short.** Every unnecessary step hides the cause.
- **starts from a known state.** In the emulator, *Start over* gives you one; in a real project, a test environment or a fresh record.
- **uses the right person.** `runas` matters more than you'd think: the administrator passes every security check.
- **shows the symptom clearly**: the error, the wrong value, the missing record.

## Where the bug hides

Read the code (in *How the environment was prepared*) and ask:

| Question | Typical answer |
| --- | --- |
| What has to be **empty**? | a cleared column, a contact without a company |
| Who has to **do** it? | someone without rights, or with column security |
| What has to be **sent**? | exactly the column a step filters on |
| What runs **afterwards**? | an asynchronous step, a second plug-in |

## After the fix

The reproduction doesn't go to waste: it becomes the **test**. Run it again after the fix, and it must not show the bug any more. Keep it, and it tells you if the bug ever comes back. In C# that's a unit test with a fake context (FakeXrmEasy and similar); here it's a list of commands.

## Writing it down

A reproduction in a ticket looks like this:

> **As** Roman Petrenko (Salesperson)
> **Steps:** create an opportunity for Contoso
> **Expected:** *Credit limit: 50000* in the description
> **Actual:** *Credit limit: none*
> **Works for:** Nina Savchuk (administrator)

Whoever picks it up can start fixing at once.
