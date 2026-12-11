**WelcomeTask** runs after an account is created. It creates a task:

- the subject is `Welcome <account name>`;
- the priority (`prioritycode`) is High, which is 2 for a task;
- **Regarding** (`regardingobjectid`) is the new account.

The id of the new account is `context.PrimaryEntityId`.
