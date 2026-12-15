Before the security team buys a SIEM, you prototype a few detection rules on an export of the activity log. `detect(events)` gets the events in time order and returns the alerts as strings. Each alert starts with the time of the event that triggered it as `HH:MM` (characters 11–15 of the ISO time).

1. **Password spray or brute force.** For `SignInFailed`, count the failures from the same `ip` within the last 15 minutes, including this one (`time >= now - 15 min`). When the count reaches 5, alert once per IP: `HH:MM password spray or brute force from <ip>: <count> failures on <distinct users> accounts`.
2. **Bulk export.** For `ExportToExcel`, count the same user's exports within the last 10 minutes, including this one. When it reaches 4, alert once per user: `HH:MM bulk export by <user>: <count> exports in 10 minutes`.
3. **Privilege change.** `AssignRole` whose `details` start with `System Administrator`: `HH:MM privilege change: <details> by <user>`.
4. **Audit tampering.** `AuditSettingsChanged` or `AuditLogDeleted`: `HH:MM audit tampering by <user>: <details>`.

## Expected output

```text
01:18 password spray or brute force from 203.0.113.50: 5 failures on 4 accounts
02:16 bulk export by eva@contoso.com: 4 exports in 10 minutes
22:40 privilege change: System Administrator to dana@contoso.com by ivan@contoso.com
22:47 audit tampering by dana@contoso.com: auditing turned off for contact
22:52 audit tampering by dana@contoso.com: audit logs before 2026-03-01 deleted
5 alert(s)
```
