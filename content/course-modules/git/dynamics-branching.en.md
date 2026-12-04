How do Git branches map to Dynamics 365 environments and solution versions? A common, workable setup is Git Flow adapted to Power Platform ALM.

## Branches ↔ environments

```text
feature/*  ──► developer environment (each dev has one, or a shared DEV)
develop    ──► DEV/TEST  (build + import on every merge)
release/*  ──► UAT       (stabilisation, business testing)
main + tag ──► PROD      (deploy the tagged build only)
hotfix/*   ──► UAT, then PROD after finishing
```

The key idea: **build once, promote the artefact.** The pipeline builds a managed solution `.zip` from a tag or release branch, and the *same file* is imported into UAT and then PROD. Never rebuild for production from a different commit.

## Solution versions ↔ tags

Dataverse solutions have a four-part version in `Solution.xml`:

```xml
<Version>1.4.0.0</Version>     major.minor.build.revision
```

Keep it in step with Git:

- `release start 1.4.0` → set `<Version>1.4.0.0</Version>` on the release branch (first commit: "Bump solution version to 1.4.0.0");
- `release finish` → tag `v1.4.0` (or `1.4.0`) on `main`;
- hotfix `1.4.1` → `<Version>1.4.1.0</Version>`, tag `v1.4.1`;
- CI builds from `develop` can stamp the revision part with the build number (`1.5.0.123`) without committing it.

A version must go **up** for every import of a managed solution upgrade, so bumping it in Git is part of the release, not an afterthought.

## Managed vs unmanaged

- **Unmanaged** in development environments only: that's where you customise, then export + unpack to Git.
- **Managed** everywhere downstream (TEST, UAT, PROD): built by the pipeline from Git. Managed solutions can be uninstalled and upgraded cleanly and prevent "quick fixes in prod" that never reach Git.

## Conflicts you'll meet

- Two features edit the same form or the same table's metadata → conflict in `Customizations.xml`/`FormXml`. Resolve carefully (it's XML; keep both changes where they don't overlap), then import the result into a dev environment to validate before merging.
- Version conflicts in `Solution.xml`: only release/hotfix branches change the version, which avoids most of them.
- Plug-in assembly version vs solution version: version them together, or deploy plug-ins through the solution only.

## A pipeline sketch (Azure DevOps)

```yaml
trigger:
  branches: { include: [develop, release/*] }
  tags:     { include: [v*] }

steps:
  - task: PowerPlatformToolInstaller@2
  - script: dotnet build src/Plugins -c Release        # plug-ins
  - task: PowerPlatformPackSolution@2                  # src/Solutions/Contoso → Contoso_managed.zip
    inputs: { SolutionSourceFolder: src/Solutions/Contoso, SolutionType: Managed }
  - task: PowerPlatformChecker@2                       # static analysis
  - publish: $(Build.ArtifactStagingDirectory)          # the artefact promoted to UAT/PROD
```

Release stages then import that artefact: DEV/TEST for `develop`, UAT for `release/*`, PROD for `v*` tags (with approvals).

## Team rules that save weeks

1. Customise in your own (or a feature's) dev environment; export + unpack to your feature branch daily.
2. Pull requests into `develop` include both C# and solution XML changes for the feature.
3. Nobody customises UAT or PROD by hand. Ever.
4. Every production deployment has a tag; every tag has a matching `Solution.xml` version.
