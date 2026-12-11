Records in CRM are rarely deleted. They are *closed*: a lead is qualified, an opportunity is won, a case is resolved. Two columns keep track of that, and interviewers love to ask about them.

## statecode and statuscode

| Column | Shown as | Says |
| --- | --- | --- |
| `statecode` | Status | which state the record is in: open or closed |
| `statuscode` | Status Reason | why exactly |

Every status reason belongs to **one** status:

| Table | `statecode` | `statuscode` |
| --- | --- | --- |
| account | 0 Active | 1 Active |
| | 1 Inactive | 2 Inactive |
| opportunity | 0 Open | 1 In Progress, 2 On Hold |
| | 1 Won | 3 Won |
| | 2 Lost | 4 Canceled, 5 Out-Sold |
| case | 0 Active | 1 In Progress, 2 On Hold, 3 Waiting for Details, 4 Researching |
| | 1 Resolved | 5 Problem Solved, 1000 Information Provided |
| | 2 Canceled | 6 Canceled |

You can add your own status reasons, but not new states of the standard tables. If you set a pair that doesn't match, the platform answers *… is not a valid status code for state code …*.

## A closed record is read-only

Open an inactive account: its fields are locked until somebody clicks **Activate**. That is a rule of the **form**. Code can still update an inactive account; what it can't do is set an impossible status.

## Closing needs a special message

Try this in the console. It fails:

```
PATCH opportunities(0bb00000-0000-4000-8000-000000000001) {"statecode":1,"statuscode":3}
```

An opportunity and a case are closed by their own messages, because closing does more than change two numbers: it creates an *opportunity close* or *case resolution* record.

| To do | Message | Emulator command |
| --- | --- | --- |
| Win an opportunity | `WinOpportunity` | `win` |
| Lose it | `LoseOpportunity` | `lose "Out-Sold"` |
| Resolve a case | `CloseIncident` | `resolve "What helped"` |
| Qualify a lead | `QualifyLead` | `qualify` |

## Qualifying a lead

A **lead** is somebody who might be interested. When it turns out to be serious, you qualify it. The platform creates an **account** (the company), a **contact** (the person) and an **opportunity** (the possible deal), and closes the lead. The lead isn't deleted: the opportunity points back at it with *Originating Lead*, so you can later ask which trade show brought the most money.

## In an interview

- Explain the difference between `statecode` and `statuscode`.
- Say what `QualifyLead` creates.
- Say why a plain Update can't win an opportunity.
