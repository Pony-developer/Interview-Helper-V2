Importing a solution fails sooner or later. Here are the failures you'll meet most, and what each one tells you.

## Missing dependencies

> *The following solution cannot be imported: … Some dependencies are missing.*

Your solution refers to something the target doesn't have: a column added in DEV outside the solution, or another solution that hasn't been installed. The error's XML lists `Required` components.

**Fix**: add the component to the solution, or deploy the other solution first. **Prevent**: work only inside a solution, and use a separate build environment, where a missing component shows up before UAT.

## The change is imported but not visible

Somebody customised the component directly in production, and an **unmanaged layer** lies on top of yours.

```text
 Active (unmanaged)      ← somebody's manual edit wins
 ContosoSales (managed)  ← your new version is hidden underneath
 System
```

**Fix**: component → *See solution layers* → *Remove unmanaged layer*. **Prevent**: no customiser rights in production; block unmanaged customisations in the environment settings.

## A column wasn't deleted

You deleted a column in DEV, and it's still in production. A plain *update* never deletes. Use **upgrade** (`StageAndUpgrade`). If deletion is refused, something still uses the column: another solution, a view, a flow.

## Plug-in errors after the import

| Symptom | Probable cause |
| --- | --- |
| `Could not load file or assembly` | a dependency isn't in the plug-in package |
| the old logic runs | the assembly's major/minor version changed: steps point to the old one |
| `Could not find … type` | a class was renamed or deleted, but the step remained |

## The import takes an hour

Large solutions, many languages, or re-importing everything. Help it: smaller solutions by area, asynchronous import, *holding/staged* upgrade outside working hours. Imports run one at a time in an environment, so a second one waits or fails.

## Flows don't work after the import

A connection reference isn't set or the owner has no access to the connection. Check the deployment settings file and who owns the flow: it should be the application user, not a person.

## How do you roll back?

There's **no undo button**. Options:

1. **Import the previous version again**. It works for logic (plug-ins, scripts, forms), but Dataverse won't take a lower version number as an upgrade: raise the number and build from the old tag.
2. **Restore the environment from a backup**: everything returns, *together with the data*. Everything entered since is lost; a last resort.
3. **Turn off** the faulty plug-in step, flow or business rule. The fastest mitigation.

So before a risky release: create a manual backup of the environment, and keep new behaviour behind an environment variable that switches it off.

## In an interview

*"The import to production failed halfway. What do you do?"* An import is transactional for the most part, so first check the state: which version is installed (`pac solution list`), whether a `_Upgrade` holding solution remained. Read the log, fix the cause in DEV, take it through UAT again. Don't fix it by hand in production: that creates an unmanaged layer, and the next release won't be visible.
