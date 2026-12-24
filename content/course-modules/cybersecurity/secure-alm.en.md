The pipeline that deploys to production is the most powerful "user" you have. It imports plug-ins that run as SYSTEM, changes roles and never takes a holiday. If it's protected worse than an administrator, an attacker will choose the pipeline.

## One road to production

The target picture is short:

1. Changes are made in a **development** environment and live in source control.
2. The pipeline builds a **managed** solution, checks it and imports it into test.
3. A **person approves**, and the same file goes to production.
4. Nobody changes production by hand: **Block unmanaged customizations** is on, and makers have no customizer role there.

"The same file" matters. If production gets a new build, the thing that was tested and approved isn't the thing that runs.

An emergency will come, so describe the exception in advance: who may switch the block off, who is told, and how the change gets back into source control on the same day.

## Sign in without a secret

Old service connections keep a client secret for months or years. Anybody who can edit the pipeline can print it. **Workload identity federation** removes the secret: Azure DevOps or GitHub gives the job a short-lived token that says "I'm this repository, this branch, this environment", and Entra ID exchanges it for an access token.

- In Azure DevOps it's the recommended type of the Power Platform service connection.
- In GitHub Actions the job needs `permissions: id-token: write`.
- Make the federated credential **narrow**: one repository and one protected environment, not every branch.

The identity is an application user in Dataverse. Give each stage its own: the one that deploys to test must not be able to touch production.

## Gates that say no

```yaml
steps:
  - task: microsoft-IsvExpTools.PowerPlatform-BuildTools.checker.PowerPlatformChecker@2
    displayName: Solution checker
    inputs:
      PowerPlatformSPN: contoso-test
      FilesToAnalyze: '$(Pipeline.Workspace)/drop/Contoso_managed.zip'
      RuleSet: '0ad12346-e108-40b8-a956-9a8f95ea18c9'
      ErrorLevel: HighIssueCount
      ErrorThreshold: 0

  - task: microsoft-IsvExpTools.PowerPlatform-BuildTools.import-solution.PowerPlatformImportSolution@2
    displayName: Import into test
    inputs:
      authenticationType: PowerPlatformSPN
      PowerPlatformSPN: contoso-test
      SolutionInputFile: '$(Pipeline.Workspace)/drop/Contoso_managed.zip'
```

A check that only writes a report is soon ignored. Decide which findings **stop** the release:

| Gate | Stops the release when |
| --- | --- |
| Secret scanning | any secret is found |
| Dependency check | a known vulnerability is high or critical, or the lock file was changed by the build |
| Solution checker | there is a high or critical issue |
| Own rules | a role gets Organization-level Delete; a table permission is Global for Anonymous Users; a step runs as SYSTEM without a reason in the description |
| After deployment | an anonymous `/_api/` request to a private table succeeds |

The fourth row is worth the effort. Solutions are XML and JSON files, so a small script can compare roles, steps and table permissions with the previous release and show a person only the **security changes**.

## Protect the pipeline itself

- **Branch protection** with a review on `main`; a review by the platform team for pipeline files and roles (`CODEOWNERS`).
- **Protected environment** for production: named approvers, and nobody approves their own change.
- Pipelines from pull requests can't use the production connection.
- **Secrets never go into variables as plain text**, and `echo` for debugging gets removed. Masking in logs is a help, not protection: an encoded secret isn't recognised.
- **Plug-in signing key** in Key Vault or a signing service, not in the repository. With managed identity for plug-ins the signature is what Entra ID trusts.
- Keep build logs and deployment history: after an incident the first question is "what went to production, when, and who approved it?"

## Settings that travel with the solution

Environment variables and connection references get different values in each environment. Two mistakes are common: a **current value** included in the exported solution, which carries test (or secret) values into production, and a deployment settings file with secrets in the repository. Keep the names in Git and the secrets in Key Vault; the pipeline passes only references.

## Backups are a security control too

Ransomware and a bad deployment look alike in the morning: the data is wrong. Know how far back an environment can be restored, take a manual backup before a risky release, and **practise** restoring to a separate environment. The solution can be rebuilt from Git; the data can't.
