Who may see what? Reading about it is dry; here you can *be* another person.

## The company

```
Assay CRM                Nina Savchuk, System Administrator
├── Sales                Viktor Hrytsenko, Sales Manager
│   ├── Sales Kyiv       Roman Petrenko, Salesperson
│   └── Sales Lviv       Kateryna Moroz, Salesperson
└── Service              Yulia Danylenko, Customer Service Representative
```

Switch at the top right, or type `runas "Roman Petrenko"`. Roman sees two accounts; Viktor sees them all. Nobody filters anything by hand: **security roles** do it.

## A role is a table

For every table and every privilege a role says **how far** it reaches:

| Depth here | In Dataverse | Reaches |
| --- | --- | --- |
| `none` | None | nothing |
| `user` | User (Basic) | records you or your team own |
| `bu` | Business Unit (Local) | everything in your unit |
| `deep` | Parent: Child Business Units | your unit and the units below |
| `org` | Organization (Global) | everything |

The privileges are `create`, `read`, `write`, `delete`, `append`, `appendto`, `assign` and `share`.

Which unit does a record belong to? The unit of its **owner**. When you assign a record, it moves.

## Asking and changing

```
access "Roman Petrenko" account Fabrikam       what may he do with this record?
roles                                          who has which role?
role set Salesperson account read deep         change a role
role add "Auditor"                             a new, empty role
role assign "Auditor" "Yulia Danylenko"
```

Only an administrator may change roles, so go back with `runas "Nina Savchuk"`.

## Three rules people forget

1. **Roles add up.** With two roles you get the widest depth of each privilege. No role can take away what another one gives.
2. **Two different errors.** *…is missing prvReadAccount privilege*: the role has nothing for that table. *SecLib::AccessCheckEx failed*: the privilege is there, but this record is out of reach.
3. **A new table is closed.** Until a role says something about it, only administrators see it.

## Append and Append To

Linking records takes two privileges. When Roman sets the customer of a case, he needs **Append** on *case* (attach this to something) and **Append To** on *account* (something may be attached to this). It's the usual answer to "he has Create, but still can't create it".

## In an interview

- Name the five depths.
- Two roles, User and Organization: which wins?
- What's the difference between Append and Append To? Give an example.
