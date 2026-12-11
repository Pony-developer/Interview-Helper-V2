The plug-ins **CreditLimit** and **FollowUpTask** are written and loaded, but nothing calls them. Register two steps with `step add`:

1. **CreditLimit** checks an account **before** it's updated, and only when `creditlimit` is sent.
2. **FollowUpTask** creates a task for every **new** account. The user shouldn't wait for it.

Try them out in the app and watch the **Event pipeline** tab.
