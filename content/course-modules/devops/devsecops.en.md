**DevSecOps** means security is checked continuously and automatically, not once before the release by a separate department.

## Shift left

The later a problem is found, the more it costs:

```text
 in the editor → in a pull request → in testing → in production → in the news
      $               $$                $$$            $$$$          $$$$$$
```

"Shift left" = move the checks to the left, towards the developer.

## What is checked and where

| Check | Looks for | Tools | When |
| --- | --- | --- | --- |
| **Secret scanning** | passwords and keys in code | gitleaks, GitHub secret scanning | before the commit, PR |
| **SAST** | dangerous code (SQL injection) | CodeQL, Semgrep, SonarQube | PR |
| **SCA** | vulnerable dependencies | Dependabot, Trivy, Snyk | PR and daily |
| **IaC scanning** | open ports, public buckets | Trivy, Checkov | PR |
| **Image scanning** | holes in OS packages | Trivy, Grype | after the build |
| **DAST** | attacks the running application | OWASP ZAP | on staging |
| **Runtime** | strange behaviour in production | Falco | always |

The difference between SAST and DAST is a favourite question: **S**tatic reads the code without running it; **D**ynamic attacks a running application from outside, like a hacker.

## How not to annoy everyone

A scanner that reports 800 problems on day one will be turned off on day two. Therefore:

1. Block only **critical and high** with a known fix.
2. Check **what's new** in the pull request; handle the old backlog gradually.
3. An exception is allowed, but written down, with a reason and an expiry date.
4. The fix should be one click away: Dependabot opens a ready pull request.

## The main rules

- **Least privilege** for people, services and pipelines.
- **Defence in depth**: several barriers; one will fail.
- **Zero trust**: being inside the network proves nothing; check every request.
- **Immutable infrastructure**: don't patch a server, replace it.
- **Assume breach**: think in advance what a thief will get and how you'll find out.

## When a vulnerability is found

Not every CVE is a fire. Ask: *Is the vulnerable code used at all? Is it reachable from the internet? Is it already exploited (the CISA KEV list)? Is there a fix?* A "critical" in a tool that isn't even called can wait; a "medium" in the login page can't.
