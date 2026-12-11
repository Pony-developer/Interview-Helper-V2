Half of a CRM developer's work is tickets: *it doesn't work*. This module is a pile of them. Each environment is broken in some way; find out how, and repair it.

## Five steps

1. **Reproduce it.** Do exactly what the user did, *as that user*: `runas "Kateryna Moroz"`. If you can't see the problem, you can't know that it's gone.
2. **Read the error.** All of it. Most tell you the table, the column or the privilege.
3. **Narrow it down.** Where does it happen, and where doesn't it?
4. **Find the cause**, not the symptom.
5. **Repair, and check both sides**: the problem is gone, *and* whatever worked before still works.

## Narrowing it down

Two questions halve the search:

| | Only one user | Everybody |
| --- | --- | --- |
| **Only on the form** | their roles; a script that checks roles | form scripts, business rules |
| **Everywhere, also by the Web API** | roles, business unit, column security | plug-ins, business rules with Entity scope |

## Where to look in the emulator

| Type | To see |
| --- | --- |
| `steps` | registered plug-in steps |
| `traces` | what the plug-ins wrote, and their errors |
| `roles` | who has which role |
| `access "User" account "Contoso"` | what a user may do with a record |
| `columns account` | columns and their choices |

The tabs **Event pipeline** and **Scripts and plug-ins** show the same with the mouse.

## Don't hide the symptom

A `try … catch` that swallows the error, the role *System Administrator* for the one who complained, a rule switched off altogether: all of them close the ticket, and open three new ones. The checklists here notice: they also test that the users didn't get too much and that the old rule still holds.

## Answering

A good answer to the user has three sentences: *what was wrong, what I did, what you should do now*. No jargon:

> Your account had lost its Salesperson role, so CRM hid everything from you. I've given it back. Please reload the page, and tell me if something is still missing.
