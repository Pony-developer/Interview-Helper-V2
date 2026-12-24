Before a build the pipeline looks at the lock file and decides whether these packages may be installed. Write `gate(packages, policy)`, which returns an array of lines.

Each package has `name`, `version`, `published` (ISO date), `resolved` (the download address), `integrity` and `installScript` (it runs code at install time). For each one, in the given order, return `<name>@<version>: <verdict>`. The first rule that matches wins:

1. `name@version` is in `policy.knownBad`: `blocked: known malicious version`.
2. `resolved` doesn't start with `policy.registry`: `blocked: comes from <host>`. Compare the whole prefix, slash included: `registry.npmjs.org.evil.example` is a different host.
3. `integrity` is missing or doesn't start with `sha512-`: `blocked: no sha512 integrity`.
4. It has an install script and its name isn't in `policy.allowScripts`: `blocked: install script`.
5. It's younger than `policy.minAgeDays` full days at `policy.now`, and `name@version` isn't in `policy.urgent`: `wait: <n> more day(s)`, where `n` is `minAgeDays` minus the age.
6. Otherwise: `OK`.

The last line is `Build: allowed` when every package is `OK`, else `Build: stopped (<b> blocked, <w> waiting)`.

A package that is exactly `minAgeDays` old is fine.

## Expected output

```text
react@19.2.0: OK
grid-tools@4.2.1: blocked: known malicious version
esbuild@0.30.1: OK
map-widget@2.0.0: blocked: comes from cdn.map-widget.example
form-kit@5.1.0: wait: 4 more day(s)
old-chart@1.0.4: blocked: no sha512 integrity
pdf-maker@7.3.0: blocked: install script
date-kit@3.0.5: OK
csv-lite@1.4.0: OK
evil-mirror@1.0.0: blocked: comes from registry.npmjs.org.evil.example
Build: stopped (5 blocked, 1 waiting)
Build: allowed
```
