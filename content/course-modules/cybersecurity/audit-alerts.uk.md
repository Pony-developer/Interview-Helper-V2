Перш ніж команда безпеки купить SIEM, ви створюєте прототип кількох правил виявлення на експорті журналу активності. `detect(events)` отримує події в часовому порядку й повертає сповіщення рядками. Кожне сповіщення починається з часу події, що його спричинила, у форматі `HH:MM` (символи 11–15 часу ISO).

1. **Розпилення паролів чи перебір.** Для `SignInFailed` рахуйте невдачі з тієї самої `ip` за останні 15 хвилин, включно з цією (`time >= now - 15 хв`). Коли їх стане 5, сповістіть один раз на IP: `HH:MM password spray or brute force from <ip>: <count> failures on <кількість різних користувачів> accounts`.
2. **Масовий експорт.** Для `ExportToExcel` рахуйте експорти того самого користувача за останні 10 хвилин, включно з цим. Коли їх стане 4, сповістіть один раз на користувача: `HH:MM bulk export by <user>: <count> exports in 10 minutes`.
3. **Зміна привілеїв.** `AssignRole`, чиї `details` починаються з `System Administrator`: `HH:MM privilege change: <details> by <user>`.
4. **Втручання в аудит.** `AuditSettingsChanged` чи `AuditLogDeleted`: `HH:MM audit tampering by <user>: <details>`.

## Очікуваний вивід

```text
01:18 password spray or brute force from 203.0.113.50: 5 failures on 4 accounts
02:16 bulk export by eva@contoso.com: 4 exports in 10 minutes
22:40 privilege change: System Administrator to dana@contoso.com by ivan@contoso.com
22:47 audit tampering by dana@contoso.com: auditing turned off for contact
22:52 audit tampering by dana@contoso.com: audit logs before 2026-03-01 deleted
5 alert(s)
```
