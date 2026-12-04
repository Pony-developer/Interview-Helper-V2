A Dynamics 365 / Dataverse project isn't only C#. Tables, forms, views, flows, security roles and web resources live in **solutions** inside an environment. To version them with Git, you export the solution and commit it in a form Git can diff and merge.

## Unpack, don't commit zips

An exported solution is a `.zip`: binary to Git, unreviewable, unmergeable. Unpack it into its component files:

```bash
pac solution export --name Contoso --path Contoso.zip --managed false
pac solution unpack --zipfile Contoso.zip --folder src/Solutions/Contoso --packagetype Both
```

(`pac` is the Power Platform CLI; `SolutionPackager.exe` is the older tool doing the same.) The result is a tree of XML and other files:

```text
src/Solutions/Contoso/
  Other/Solution.xml            ← name, publisher, <Version>1.3.0.0</Version>
  Other/Customizations.xml      ← entity/table definitions, ribbons…
  Entities/account/FormXml/…    ← forms
  WebResources/…                ← JavaScript, HTML, images
  Workflows/…                   ← cloud flows, classic workflows
```

Now a change to a form is a readable diff in a pull request. To deploy, the pipeline **packs** the folder back into a zip (`pac solution pack`) and imports it.

## A typical repository layout

```text
.gitignore
src/
  Solutions/Contoso/            unpacked solution (source of truth)
  Plugins/                      plug-in and Custom API C# projects
  WebResources/                 TypeScript sources for form scripts (built into the solution)
  PCF/                          PCF controls
tests/                          plug-in unit tests (FakeXrmEasy, etc.)
pipelines/                      Azure DevOps YAML / GitHub Actions
deployment/                     settings files, data for configuration tables
```

## What to keep out

```text
bin/
obj/
*.zip                  # build artefacts: the pipeline packs them
*.user
.vs/
node_modules/
*.snk                  # signing key: in a secure file store, not Git
appsettings*.json      # connection strings, secrets
```

Never commit connection strings, client secrets or passwords for Dataverse environments. Pipelines read them from a key vault or protected variables; developers use user secrets or environment variables. If one leaks into history, rotate it first.

## Making exports merge-friendly

- Export and unpack with the **same tool version** across the team, otherwise files reorder and diffs explode.
- Commit unpacked changes promptly after changing the dev environment ("export after every work session"), on a feature branch.
- Use **solution segmentation** and separate solutions per area to reduce overlapping edits in `Customizations.xml`.
- Prefer source-first artefacts (TypeScript, C#, PCF) where possible: they merge naturally.
- Formatting noise: some teams run a normaliser (sort XML attributes) before committing.

## Source of truth

The healthy model: **Git is the source of truth; environments are built from it.** A developer environment is disposable; pipelines import the solution from the repository into TEST/UAT/PROD. The unhealthy model ("prod is the truth, we export it sometimes") is how changes get lost and nobody knows what changed when.

## Tools in the pipeline

Azure DevOps (Power Platform Build Tools) and GitHub Actions (`microsoft/powerplatform-actions`) provide tasks to export, unpack, pack, check (Solution Checker), import and publish. The next lecture puts them together with branches and versions.
