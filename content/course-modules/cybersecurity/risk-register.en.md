After a threat-modelling session the team has a list of threats for its Dynamics 365 solution. Write `assess(threats)`, which turns it into a sorted risk register: an array of lines to print.

- The **score** is `likelihood × impact`. If a threat is `mitigated`, its residual score is half of that, rounded up (`Math.ceil`).
- The **rating** by score: 15 and more is `critical`, 10 and more `high`, 5 and more `medium`, the rest `low`.
- Sort by score, highest first; equal scores by `id`.
- Each line: `ID [rating] score title`, and ` (mitigated)` at the end for mitigated threats.
- The last line: `Fix first: ` and the ids of the threats that are **not** mitigated and rated `critical` or `high`, in the order of the register, separated by `, ` (or `nothing`).

## Expected output

```text
T1 [critical] 20 Client secret of the integration committed to Git
T3 [high] 12 Stored XSS in an HTML web resource
T4 [high] 12 Plug-in trace log keeps passport numbers
T2 [medium] 8 Portal contact reads other customers' cases (mitigated)
T6 [low] 4 Admin deletes the audit log to hide changes
T5 [low] 3 Brute force against portal local login (mitigated)
Fix first: T1, T3, T4
```
