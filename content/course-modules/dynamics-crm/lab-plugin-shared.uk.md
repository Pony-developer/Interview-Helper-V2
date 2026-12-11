Коли акаунт **ставлять** на credit hold, менеджер отримує завдання. Два плагіни працюють разом:

1. **NoteTheHold** (PreOperation, має pre-image з `name` і `creditonhold`) з'ясовує, чи утримання щойно ввімкнули: у Target true, а до того не було. Якщо так, кладе `Credit hold: <назва акаунта>` у `context.SharedVariables["reason"]`.
2. **TellTheManager** (PostOperation) створює завдання з цією темою, якщо причина є.

Збереження *Yes* поверх *Yes* або вимкнення утримання нічого не створює. Shared variables, як і Target, мають `Contains`.
