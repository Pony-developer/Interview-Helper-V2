In code reviews, interviews and tickets you **read** much more code than you write. These quizzes train that: each shows a short plug-in, query or script and asks what happens.

## How to read

1. **Find the trigger.** Which message, which stage, sync or async? Half the answer is in the registration, not in the code.
2. **Follow the values.** What is in the Target *for this call*? Can it be null? Is it an `OptionSetValue` or a number?
3. **Look for side effects.** An `Update` on the same table, a `Create` before the record exists, a `throw` after other work.
4. **Ask *what if*.** Empty, zero, a contact instead of an account, another user.

## Then check

Every question can be verified in the emulator, and that is the point. When you've answered, open the [CRM playground](/crm-playground), type the code into a plug-in or a form script, and run it. Where you were wrong, find out why: that's where the learning is.

## The usual suspects

| You see | Think of |
| --- | --- |
| `target["x"]` | is `x` always sent? |
| `.Value` | can it be null? |
| `service.Update` on the same table | filters and loops |
| `PreOperation` + `Create` + the record's id | it doesn't exist yet |
| `if (!value)` | zero |
| `.name` on a lookup | it's an array |
| `await` in OnSave | too late |
| a filter on an outer-joined table | the join became inner |
| `'0'` for a choice | numbers have no quotes |
