The second project is a service desk. A case comes in by phone, gets a meaningful title, is worked on, perhaps by people from other departments, is resolved, and leads to a request for feedback.

```
call ──► case ──► work (tasks, team) ──► resolved ──► feedback
 (1)      (2,3)        (4, 6)               (7)          (8)
                          report (5)
```

| Step | What the business wants | Tool |
| --- | --- | --- |
| 1 | an agent records a call | the app |
| 2 | the title starts with the customer's number | plug-in, PreOperation |
| 3 | the agent sees at once who is calling for which company | form script |
| 4 | a case can't be resolved while work is still open | plug-in on *Close* |
| 5 | the manager sees cases by customer | FetchXML |
| 6 | a salesperson helps out on the team's cases | team and role |
| 7 | after an outage, all cases of a customer are resolved together | Web API |
| 8 | every resolved case triggers a request for feedback | asynchronous plug-in |

## Polymorphic lookups

The customer of a case (`customerid`) can be an **account or a contact**. That one fact shapes half of this project:

- in a plug-in, `customer.LogicalName` says which it is;
- in a script, `value[0].entityType`;
- in the Web API, `_customerid_value` holds the id, and binding needs `customerid_account` or `customerid_contact`;
- in FetchXML, grouping by `customerid` mixes companies and people, which is exactly what a service manager wants to see.

Regarding (`regardingobjectid`) of a task is polymorphic as well, which you'll use in step 4.

## Messages of their own

Resolving isn't an Update: it's the message **Close** (`CloseIncident`). Register steps on *Close* to react to it. On the Target of Close there's no case, only a resolution, so read the case with `Retrieve` when you need it.
