When an account is **put** on credit hold, the manager gets a task. Two plug-ins work together:

1. **NoteTheHold** (PreOperation, has a pre-image with `name` and `creditonhold`) finds out whether the hold has just been turned on: it's true in the Target and wasn't true before. If so, it puts `Credit hold: <account name>` into `context.SharedVariables["reason"]`.
2. **TellTheManager** (PostOperation) creates a task with that subject, if there is a reason.

Saving *Yes* over *Yes*, or turning the hold off, creates nothing. Like the Target, shared variables have `Contains`.
