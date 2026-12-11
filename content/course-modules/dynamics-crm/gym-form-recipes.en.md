Ten small scripts that come back in every project. All of them start with:

```javascript
const formContext = executionContext.getFormContext();
```

| I want to | Recipe |
| --- | --- |
| know if it's a new record | `formContext.ui.getFormType() === 1` |
| set a default value | `getAttribute("x").setValue(8)`, only on a new record |
| hide a field | `getControl("x").setVisible(false)` |
| hide a section | `ui.tabs.get("TAB").sections.get("SECTION").setVisible(false)` |
| hide a tab | `ui.tabs.get("TAB").setVisible(false)` |
| make a field required | `getAttribute("x").setRequiredLevel("required")` |
| lock everything | `ui.controls.forEach(c => c.setDisabled(true))` |
| complain at a field | `getControl("x").setNotification("Why", "id")` |
| show a message on top | `ui.setFormNotification("Text", "WARNING", "id")` |
| stop a save | `executionContext.getEventArgs().preventDefault()` |

## Form types

`getFormType()` returns 1 for *create*, 2 for *update*, 3 for *read-only* and 4 for *disabled* (an inactive record). Set default values only for type 1, or you'll overwrite what users have entered.

## Say it once, undo it always

Any script that does something *if* must undo it *otherwise*:

```javascript
formContext.getAttribute("mobilephone").setRequiredLevel(isPhone ? "required" : "none");
```

Writing it as one line with a condition makes it impossible to forget the second half.

## null is not 0

```javascript
if (!value) return;          // also leaves when the value is 0!
if (value === null) return;  // leaves only when it's empty
```

## Cleaning what people type

```javascript
const digits = phone.getValue().replace(/\D/g, "");
```

Then validate with a regular expression, and write the clean value with `setValue`. That doesn't start OnChange again, so there's no loop.

## Ids are strings

Every notification has an id. Use the same id to replace it, and to clear it. Two scripts with the id `"1"` will fight, so choose a telling one, such as `"credit-hold"`.

## In an interview

- The four form types.
- How do you lock a whole form? Why does *Save* still work for changed fields?
- Why does a notification need an id?
