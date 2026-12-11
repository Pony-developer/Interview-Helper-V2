Three more tools that need no code: business rules, alternate keys and relationship behaviour.

## Business rules

A business rule is *when … then …* for one record:

```
rule add account "Explain the hold" when creditonhold eq Yes then require description, lock creditlimit
```

| Part | Choices |
| --- | --- |
| condition | `eq`, `ne`, `gt`, `lt`, `null`, `not-null` |
| action | `show`, `hide`, `lock`, `unlock`, `require`, `optional`, `set`, `error` |

When the condition stops being true, the emulator undoes showing, locking and requiring. In the real designer you draw the *else* branch yourself.

## Scope

By default a rule runs on **forms**. With the **Entity** scope the server runs it as well:

```
rule add account "Ceiling" scope table when creditlimit gt 200000 then error creditlimit "Ask the finance team"
```

Of course the server can't hide a field, so only *set a value* and *show an error* make sense there. Entity scope is what makes a rule safe from imports and the Web API.

What a business rule can't do: look at other records, call the server, loop, or react to a delete. Then you need a plug-in.

## Alternate keys

Other systems don't know your GUIDs. They know an account number. An **alternate key** tells Dataverse that a column is unique:

```
key add account accountnumber
```

Now you get two things at once: duplicates are refused with *412*, and a record can be addressed by the key:

```
PATCH accounts(accountnumber='ACC-100') {"name":"Tailspin Toys"}
```

If ACC-100 exists, it's updated; if not, it's created. That's an **upsert**, and it's the heart of most integrations.

## What happens to the children

When a parent is deleted, the relationship decides about its children:

| Behaviour | Effect | In the emulator |
| --- | --- | --- |
| Cascade | the children are deleted too | opportunities and cases of an account |
| Remove Link | the children stay, the lookup becomes empty | a custom lookup |
| Restrict | the delete is refused | nothing by default |

```
relationship set contact_customer_accounts restrict
```

Besides *Delete*, real relationships also define what happens on Assign, Share, Unshare, Reparent and Merge. A relationship where everything cascades is called **Parental**.

## In an interview

- Compare a business rule with a form script and with a plug-in.
- Explain the Entity scope.
- Explain an alternate key and upsert.
- Name three delete behaviours.
