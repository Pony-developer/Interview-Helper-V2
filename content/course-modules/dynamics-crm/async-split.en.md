A plug-in that both checked and announced new opportunities made every save slow. It has been split into two steps; write both plug-ins:

- **CheckDeal**, synchronous, before the save: a deal above **1 000 000** is refused with a message that starts with `Too big`;
- **AnnounceDeal**, in the background, after the save: a deal above **100 000** gets a task `Announce: <name>` that regards it.
