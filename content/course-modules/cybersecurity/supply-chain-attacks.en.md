Your solution contains code you never wrote: npm packages in a PCF control, NuGet packages in a plug-in, a vendor's managed solution, a pipeline task, a tool plug-in that a colleague installed. An attacker who gets into one of them gets into everybody who uses it, with your rights. In the OWASP Top 10 of 2025 this has a category of its own: **software supply chain failures**.

## What happened recently

- **npm worms.** In September 2025 the *Shai-Hulud* worm infected hundreds of packages. An install script looked for tokens on the machine, published them, and used the npm token to infect the victim's own packages. A second wave came in November 2025 and smaller ones in spring 2026.
- **A pipeline action.** In March 2025 the popular GitHub action `tj-actions/changed-files` was changed so that it printed secrets into build logs. Version tags were moved to the bad commit, so projects that had "pinned" `v45` got it as well.
- **The answer of the registries.** npm shortened the life of tokens, withdrew the ones that bypass two-factor authentication, and promotes **trusted publishing**: the pipeline proves its identity with a short-lived OIDC token, and no secret is stored. That closes token theft. It doesn't help if the pipeline itself runs hostile code.

The pattern repeats: the bad version lives for hours or a few days, and most victims got it because their build took *the newest version* automatically.

## npm for PCF controls and web resources

| Rule | How |
| --- | --- |
| Install exactly what was reviewed | commit `package-lock.json`, use `npm ci` in the pipeline |
| Don't be the first to try a release | `min-release-age` in `.npmrc` |
| Don't run code at install time | `ignore-scripts=true`, exceptions one by one |
| Fewer packages | ask whether ten lines of your own would do |

```ini
# .npmrc
min-release-age=7
ignore-scripts=true
```

A waiting period delays fixes too. When an urgent security patch comes out, install that exact version on purpose; `min-release-age-exclude` exists for exceptions. `npm audit` finds **known** vulnerabilities. It says nothing about a package that was poisoned this morning.

## NuGet for plug-ins

- Turn on lock files (`RestorePackagesWithLockFile`) and restore with `dotnet restore --locked-mode` in the pipeline.
- Use **package source mapping**: `Contoso.*` comes only from your own feed. Otherwise somebody can publish a public package with the name of your internal one (dependency confusion).
- Treat restore warnings from **NuGetAudit** about vulnerable packages as errors in the release build.
- A plug-in package carries its dependencies into the sandbox. They run with the plug-in's rights, SYSTEM service included.

## Pipelines

- Pin third-party actions to a **full commit SHA**, not to a tag: `uses: some/action@<40-character sha>`. A tag can be moved, a commit can't.
- Give the job the smallest token (`permissions: contents: read`).
- Don't run the code of a pull request from a fork in a job that can see secrets.
- Install and build in one job, deploy in another. The job that runs `npm ci` doesn't need the right to import into production.

## Dynamics has its own supply chain

- **Vendors' managed solutions.** Before you import one, look inside: plug-in assemblies and steps, security roles with Organization depth, web resources, the external addresses it calls. Test it in a separate environment, and ask the vendor for an **SBOM** (a list of components) and for a contact for security reports.
- **XrmToolBox and similar tools.** Every tool plug-in works with *your* connection. If you're a system administrator, so is the plug-in. Install only the ones you need, from known authors, and connect to production with an account that has fewer rights.
- **Libraries copied by hand.** `jquery.min.js` in a web resource, saved in 2016, is a dependency that no scanner sees. Write down the name and version, or bring it in through npm.
- **Browser extensions.** An extension with access to `*.dynamics.com` reads the page as the user does. Allow a short list by policy.

## When a package turns out to be bad

1. Search lock files and build logs: was that version installed anywhere, on a laptop or a build agent?
2. If it was, treat **every secret on that machine** as stolen, not only the npm token. Rotate them.
3. Pin a clean version, clear caches, rebuild on a clean agent, redeploy.
4. Check what was published or deployed from there since the installation.

An inventory makes step 1 a matter of minutes. Without one it takes days, and that's the real reason to keep an SBOM.
