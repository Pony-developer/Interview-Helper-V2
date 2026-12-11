A form script is JavaScript that runs on a form. In the emulator you write it in the editor, press **Load the script into the form**, and the form opens with your code attached.

## A script and its handlers

```javascript
var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const name = formContext.getAttribute("name").getValue();
    formContext.ui.setFormNotification("Hello, " + name, "INFO", "hello");
  }
};
```

A function alone does nothing. It has to be attached to an **event**. In a real environment you do it in the form designer (*Pass execution context as first parameter* must be ticked). In the emulator:

```
handler add account onload Contoso.Account.onLoad
handler add account onchange customertypecode Contoso.Account.toggleBilling
handler add account onsave Contoso.Account.onSave
```

Practices have these handlers attached already: see *How the environment was prepared*.

The object `Contoso` is a **namespace**. Every script of a form shares one page, so two global functions named `onLoad` would overwrite each other.

## Attribute or control?

| You want to change | Use | Examples |
| --- | --- | --- |
| the **data** | `getAttribute("x")` | `getValue`, `setValue`, `setRequiredLevel`, `addOnChange` |
| the **look** | `getControl("x")` | `setVisible`, `setDisabled`, `setNotification`, `addOption` |
| a tab or a section | `formContext.ui.tabs.get("TAB")` | `setVisible`, `sections.get("SECTION")` |
| the form | `formContext.ui` | `setFormNotification`, `getFormType` |

## What values look like

| Column | `getValue()` gives |
| --- | --- |
| text, number, yes/no | the value or `null` |
| choice | the **number**, such as 3 (`getText()` gives the label) |
| date | a `Date` |
| lookup | `null`, or an array: `[{ id, name, entityType }]` |

The lookup array is the classic stumbling block: it's `value[0].name`, after a check for `null`.

## Three events

- **OnLoad** runs when the form opens.
- **OnChange** runs when the *user* changes a column. It doesn't run when a script calls `setValue`, and it doesn't run when the form opens.
- **OnSave** runs before the data is sent, and may stop it: `executionContext.getEventArgs().preventDefault()`.

So a rule such as *show Billing only for customers* needs the same function twice: on load, for the first picture, and on change.

## When it breaks

A mistake in a handler opens a **Script Error** dialog, and the form carries on without it. The whole message is in **Scripts and plug-ins → Browser console**, together with whatever you `console.log`.

## In an interview

- Explain `executionContext` and `formContext`, and why `Xrm.Page` is deprecated.
- Attribute versus control, with two examples each.
- Why register one function for both OnLoad and OnChange?
