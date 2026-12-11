So far you have read about Dynamics CRM. From here on you can *use* one: this course has an emulator, a small CRM that runs in your browser. It has accounts, contacts, leads, opportunities, cases and tasks, users with security roles, form scripts, plug-ins, FetchXML and the Web API. Nothing is installed, and nothing can break: **Start over** brings everything back.

## Three parts of the screen

1. **The app** looks like a model-driven app: the site map on the left, views (lists of records), forms with tabs, and a command bar (Save, Assign, Delete…).
2. **Developer tools** are below it:
   - **Console**: type commands, Web API requests and FetchXML;
   - **Event pipeline**: what the server did for every save;
   - **Scripts and plug-ins**: handlers, registered steps and the plug-in trace log;
   - **Columns**: the logical names of the open table.
3. **The requirements** under a practice: what will be checked.

## Every click is a command

Open Contoso, change the phone and save. The console shows:

```
> open account "Contoso"
> set telephone1 "+380 44 555 5555"
> save
```

You can click or type, whichever you like: the result is the same. Your commands *are* your answer. The **Commands** tab of a practice lists them, so you can correct one and replay the rest. Type `help` to see them all.

Notice `telephone1`: the form says *Main Phone*, but code always uses the **logical name**. The emulator shows it in grey next to every field.

## What is real and what isn't

| As in Dynamics 365 | Simplified |
| --- | --- |
| Logical names, choice values, status reasons | Only a few tables and columns |
| Web API, FetchXML and their error messages | No `$batch`, no paging beyond one page |
| Pipeline stages, depth, images, rollback | Plug-ins are written in JavaScript, not C# |
| Client API: `formContext`, `Xrm.WebApi` | One form per table |
| Business units, roles, sharing, column security | Console commands such as `open` and `step add` exist only here |

The dates are frozen too: inside the emulator it is **2 March 2026**.

## The people

You start as **Nina Savchuk**, the system administrator. The list at the top right switches to a manager, two salespeople and a support agent. Each sees different records, which becomes important in the security module.

Want to play without a task? Open the [CRM playground](/crm-playground).
