A senior task is short to state and long to think about. *"Show the number of open cases on the account."* One line. Here's how to think about it aloud.

## Question the requirement

- *Who needs it, and how fresh?* If once an hour is enough, a **rollup column** does it with no code.
- *Where is it shown?* If only on one form, a subgrid with a count, or a script, may do.
- *Will anybody filter or sort by it?* Then it must be a real column.

Offering the solution without code first is the strongest opening a senior developer has.

## List the events

If it has to be exact and immediate, write down **everything** that can change the number:

| Event | Message |
| --- | --- |
| a case is created | Create |
| a case is resolved | Close |
| a case is deleted | Delete |
| a case is reopened or cancelled | Update of `statecode` |
| a case moves to another customer | Update of `customerid`: *two* accounts change |
| cases are merged | Merge |

Most candidates find three. Finding the fifth makes you memorable.

## Choose: count along or recalculate

*+1 and −1* is cheap and drifts. *Recalculating* costs a query and can't be wrong for long. Say which, and why.

## Look at the neighbours

- The customer may be a **contact**: the lookup is polymorphic. Check `LogicalName`.
- The user who resolves the case may have **no right** to write to the account: the system service.
- Does updating the account start **other plug-ins**? Their filtering attributes must not include this column.
- Two people close a case at the same moment: **recalculating** still ends up right more often than adding.

## Say what you left out

*"I haven't handled moving a case to another customer. I'd add an Update step with a pre-image, and recalculate both."* Perfect. You don't have to build it all in fifteen minutes, but you do have to know that it's missing.

## Your turn

The next practices are two such tasks. For each, before you type: say the requirement, the events, the choice, the risks. Two minutes, aloud.
