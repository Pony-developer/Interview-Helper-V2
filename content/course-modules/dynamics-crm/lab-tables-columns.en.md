Adding a column is the first thing a new CRM developer is asked to do. In a real environment you do it in the maker portal, inside a solution. In the emulator you do the same with short commands.

## A column

```
column add account new_tier choice "Tier" "Bronze, Silver, Gold"
column add account new_lastaudit datetime "Last Audit"
column add account new_managerid lookup "Account Manager" contact
```

The parts are: the table, the **logical name**, the type, the label, and for some types one more thing (the options of a choice, the target of a lookup).

| Type here | In Dataverse | Holds |
| --- | --- | --- |
| `text`, `memo` | Text, Multiline text | words |
| `int`, `decimal`, `money` | Whole number, Decimal, Currency | numbers |
| `bool` | Yes/No | true or false |
| `datetime` | Date and time | a moment |
| `choice` | Choice | a number with a label |
| `lookup` | Lookup | a link to a record |

## Why new_?

Every custom name starts with the **prefix of the publisher** of your solution, such as `new_` or `contoso_`. Two vendors can then both add a *Tier* column to the same environment without a clash. You can't change the prefix afterwards, so agree on it on day one and never use the default `new_` in a real project.

## A choice stores a number

The options of `new_tier` become `100000000 = Bronze`, `100000001 = Silver`, `100000002 = Gold`. Run `columns account` to see them. Forms show the label; plug-ins, scripts, FetchXML and the Web API all use the number.

## A table

```
table add new_project "Project" "Projects"
column add new_project new_accountid lookup "Account" account
```

A new table arrives with its **primary column** (`new_name`, the one shown as a link), an owner, a status, and *Created On* and *Modified On*. Adding a lookup also creates the **relationship**: one account has many projects. Look at the *Related* tab of an account.

## Required: only on the form

```
column require account telephone1 required
```

*Business required* puts a red star on the form, and the form refuses to save without a value. But it is **not** enforced for the Web API, imports or plug-ins. If a value must never be missing, you need a plug-in (or, for simple cases, a business rule with Entity scope). This surprises many people, so the next practices make you see it.

## In an interview

- Explain what a publisher prefix is for.
- Say what *business required* does and doesn't guarantee.
- Say what adding a lookup column creates.
