You aren't a lawyer, and this lecture doesn't make you one: the decision about whether a law applies belongs to the company's legal team or data protection officer. But laws set **deadlines**, and only the technical team can meet them. If nobody can say within a day which records were read, the best legal department won't help.

The dates below are as of December 2026.

## The map

| Rule | Whom it concerns | What the team feels |
| --- | --- | --- |
| **GDPR** | anyone who processes personal data of people in the EU | breach notification, data subject requests, deletion |
| **NIS2** | medium and large organisations in listed sectors (energy, transport, health, digital services, public administration…) | risk management, MFA, supply chain security, fast incident reports |
| **DORA** | banks, insurers and other financial companies, since January 2025 | register of IT suppliers, resilience testing, incident reports |
| **Cyber Resilience Act (CRA)** | manufacturers of products with digital elements sold in the EU, software included | vulnerability handling, updates, SBOM, reporting |
| **AI Act** | providers and users of AI systems in the EU | telling people they talk to an AI, documentation for high-risk uses |

NIS2 is a directive: each country has its own law with its own details. Many Dynamics customers aren't covered directly but still feel it, because a covered client puts the requirements into the contract with its suppliers.

## The clocks

| Rule | First message | Then | Final |
| --- | --- | --- | --- |
| **GDPR** | 72 hours after becoming aware, to the supervisory authority | the people concerned, without undue delay, if the risk to them is high | |
| **NIS2** | 24 hours: early warning | 72 hours: incident notification | one month: final report |
| **CRA** | 24 hours: early warning | 72 hours: notification | 14 days after a fix is available, for an actively exploited vulnerability |

The clock starts when you **become aware**, not when the analysis is finished. So the first message may be incomplete, and it should go out on time.

For software companies the CRA is the news of this year: the reporting duties have applied since **11 September 2026**, the main ones follow on **11 December 2027**. If you sell a product, for example an add-on for Dynamics that customers install, ask your lawyers now. Software offered purely as a service is usually a matter for other rules, NIS2 among them.

## The AI Act in a Dynamics project

- Banned practices and the duty to train staff in AI: since February 2025.
- **Transparency**: since August 2026 a person has to be told that they're talking to a machine, unless it's obvious. A customer-service agent on your portal needs a clear line at the start of the conversation.
- **High-risk** uses, such as choosing job candidates or assessing creditworthiness: the strict duties were postponed to **December 2027**. If your agent ranks applicants, that's the date in your plan.

## What to build so the answer takes an hour, not a week

1. **A data map**: which tables, columns, attachments, logs and integrations hold personal data, and why.
2. **Logs that answer "who read it"**: Purview activity logging, portal and WAF logs, kept long enough. Many breaches are found months later.
3. **Audit** on the important tables, with retention set on purpose.
4. **An SBOM and an inventory** of solutions, packages, agents and integrations with owners.
5. **A contact list and a message template** in the runbook: who decides, who writes to the regulator, how to reach them on a Saturday.
6. **Deletion that works everywhere**: notes, e-mails, files, exports, the test environment, the data lake, agent transcripts.
7. **A rehearsal.** Once a year play through a portal leak and write down how long it took to answer three questions: which data, how many people, since when.

## How to talk about it in an interview

You don't need article numbers. A strong answer connects a duty with a mechanism: "We had 24 hours for the first report, so the alert on anonymous `/_api/` requests went straight to the person on duty, and the runbook had the list of tables with personal data."
