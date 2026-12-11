**WelcomeTask** виконується після створення акаунта. Він створює завдання:

- тема (`subject`): `Welcome <назва акаунта>`;
- пріоритет (`prioritycode`): High, для завдання це 2;
- **Regarding** (`regardingobjectid`): новий акаунт.

Id нового акаунта — `context.PrimaryEntityId`.
