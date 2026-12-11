Keep this table at hand. The left column is what you'll hear; the right one is where to look first.

## Saving fails

| What they say | Look at |
| --- | --- |
| a sentence in plain language ("*The credit limit can't…*") | a plug-in or a business rule: search for that text |
| *Required fields must be filled in* | required columns, business rules, `setRequiredLevel` |
| nothing happens on Save | a script with `preventDefault`, or a field notification |
| *infinite loop* | two plug-ins or flows that update each other |
| *The given key was not present* | a plug-in that expects a column nobody has sent |
| *Incorrect attribute value type* | a number without `OptionSetValue` or `Money` |
| *… is missing prv…* | a role without that privilege |
| *SecLib::AccessCheckEx failed* | the record is out of reach: depth, sharing, owner |
| *… is not a valid status code* | statecode and statuscode that don't match |
| *duplicate key*, *412* | an alternate key, or somebody changed the record first |

## It's slow

| What they say | Look at |
| --- | --- |
| every save is slow | synchronous steps without filtering attributes; calls to other systems |
| one view is slow | too many columns, `like '%…'`, no useful filter |
| the form opens slowly | scripts in OnLoad, many subgrids and quick views |

## It's wrong

| What they say | Look at |
| --- | --- |
| records are missing | roles, business unit, the filter of the view, inactive records |
| a value is empty for some people | column security |
| a number doesn't add up | an inner join, closed records, a counter that was never recalculated |
| it happens twice | a step registered twice, or a flow *and* a plug-in |
| it doesn't happen at all | the step is disabled, the wrong message or stage, a filter on the wrong column |
| it works in dev, not in test | solution version, steps, environment variables, reference data |

## Ping-pong

Two plug-ins that keep records in sync deserve a word of their own. *Account changed → update the contact. Contact changed → update the account.* Each is right, and together they never stop.

The cure is to **write only what differs**: read the current value, and if it's the same already, leave. The second plug-in then finds nothing to do, and the game is over after one round.

## In an interview

- *Users say CRM is slow.* What do you do in the first ten minutes?
- *It works for me, but not for the user.* Where do you look?
- How do you stop two plug-ins from calling each other for ever?
