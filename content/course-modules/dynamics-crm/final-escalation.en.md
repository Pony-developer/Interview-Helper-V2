The support desk needs two plug-ins for cases (`incident`). Both steps are registered already.

**OneUrgentCase** (PreOperation of Create): a customer may have only **one active case of High priority**. If there is one already, refuse the new one, and name the existing case in the message.

**EscalateCase** (PostOperation of Create): a new **High** case gets a task

- with the subject `Escalation: <case title>`,
- with High priority (2 for a task),
- regarding the case.

Cases of Normal or Low priority, or with no priority at all, pass without either. The customer (`customerid`) is an EntityReference, the priority an OptionSetValue.
