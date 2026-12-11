Plug-in code does nothing until it's **registered**: a step says *when* to run it. In a real project you use the Plug-in Registration Tool or a pipeline. Here it's one command:

```
step add CreditLimit Update of account preoperation filter creditlimit preimage creditlimit
```

Read it aloud: *run CreditLimit on the Update of an account, before the database write, only when the credit limit is sent, and give it the old credit limit*.

## The stages

Save something and open the **Event pipeline** tab:

```
Update account "Contoso" · depth 1
  20 PreOperation · CreditLimit
  30 Main operation · Update is written to the database
  40 PostOperation · FollowUpTask → queued as a system job
System job · FollowUpTask (async)
```

| Stage | Good for |
| --- | --- |
| 10 PreValidation | refusing early, before the transaction begins and before security checks |
| 20 PreOperation | changing the Target: defaults, cleaning, calculations |
| 30 Main operation | the platform's own work, not yours |
| 40 PostOperation | creating related records: the record exists now |

## Synchronous or asynchronous

**Sync** steps run while the user waits, and an error in them undoes everything. **Async** steps (PostOperation only) run later as a *system job*: the user doesn't wait, and an error doesn't undo the save. Sending emails and calling other systems should be async.

## Filtering attributes

`filter creditlimit` makes an Update step run only when that column is **sent**. Without a filter your plug-in runs on every save of every account, for a phone number as well. It's the cheapest performance fix there is, and a common interview question.

A column that is sent with its old value counts as sent. A form sends only changed columns, but an integration may send them all.

## Images

The Target has the new values. To see the **old** ones, register a **pre-image**:

```javascript
const before = context.PreEntityImages["image"];
const old = before.GetAttributeValue("estimatedvalue");
```

| | Create | Update | Delete |
| --- | --- | --- | --- |
| pre-image | no: there was nothing | yes | yes |
| post-image (stage 40) | yes | yes | no: there is nothing |

An image costs no extra query of yours. List only the columns you need. (In the emulator the image is always called `image`; in a real project you choose the alias.)

## Passing data on

Two steps of the same operation can share data in `context.SharedVariables`, from an earlier stage to a later one.

## In an interview

- Choose a stage for: validation, default values, creating a task, sending an email.
- Explain filtering attributes.
- Say when a pre-image isn't available, and why.
