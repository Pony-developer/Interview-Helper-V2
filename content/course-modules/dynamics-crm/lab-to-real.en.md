You have customized, scripted, queried and secured a CRM. Here is where the same things live in a real environment, so your first day doesn't feel like a first day.

| In the emulator | In a real environment |
| --- | --- |
| `table add`, `column add` | [make.powerapps.com](https://make.powerapps.com) → *Solutions* → your solution → *New* |
| `rule add` | the table → *Business rules* |
| `key add` | the table → *Keys* |
| `relationship set` | the table → *Relationships* → *Advanced options* |
| loading a form script | a **JavaScript web resource** in the solution |
| `handler add` | the form designer → *Events* |
| loading plug-ins | a C# project: a signed assembly, or a package with dependencies |
| `step add` | the **Plug-in Registration Tool** (`pac tool prt`) |
| `traces` | the *Plug-in Trace Log* table, or the trace viewer in XrmToolBox |
| `FETCH` | **FetchXML Builder** in XrmToolBox |
| `GET`, `POST`… | Insomnia, Postman, or the browser with `/api/data/v9.2/` |
| `role set` | the Power Platform admin center → *Security roles* |
| `runas` | a test user: never test as an administrator |

A free place to practise is a **Power Apps Developer environment**.

## How to take a task apart

Every task in the final project asks the same question: *which tool?* Go through it from the cheapest to the most expensive:

1. **Does it only help the user on the form?** A business rule; if it's too weak, a form script.
2. **Must it hold for everyone, the Web API included?**
   - one record, a simple condition → a business rule with Entity scope;
   - other records, a calculation, a clever message → a synchronous plug-in in PreOperation.
3. **Does something happen *afterwards*?** Create a record in the same transaction → PostOperation, sync. Slow work or another system → async, or a flow.
4. **Is it about who sees what?** Security, never hiding.
5. **Does it come from outside?** The Web API with alternate keys.

## Say it aloud

In an interview the *why* counts more than the code. A good answer has three sentences: *what I would use*, *why not the cheaper tool*, *what could go wrong*. For example:

> A contract above a million must never be saved. I'd use a business rule with Entity scope, because it's one condition on one record. A form script would be bypassed by imports. If the limit had to come from another table, I'd move it into a plug-in.

Now build the final project. Each part takes a few tools at once.
