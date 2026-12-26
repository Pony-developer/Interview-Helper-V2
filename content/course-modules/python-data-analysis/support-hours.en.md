A support service writes the time of tickets in UTC. The team works in Kyiv from 9:00 to 18:00, Monday to Friday. Find out when people write.

- `prepare(tickets)`: a new table where `opened` and `closed` are times in the zone `Europe/Kyiv`, with the column `hours`: how long the ticket was open, rounded to 2 digits. If it isn't closed, the value is missing;
- `by_weekday(df)`: a dictionary from the English name of the weekday to the number of tickets opened on it. Start from Monday; only days that occur;
- `outside_hours(df)`: a list of ids of tickets opened outside working time by Kyiv time: on a weekend, before 9:00, or at 18:00 and later;
- `waiting(df, now)`: a dictionary from the id to the number of whole hours since the opening, for tickets that aren't closed.

Look at ticket 3: in UTC it's still Saturday, and in Kyiv already Sunday.

## Expected output

```text
{'id': 'int64', 'opened': 'datetime64[us, Europe/Kyiv]', 'closed': 'datetime64[us, Europe/Kyiv]', 'hours': 'float64'}
                     opened  hours
0 2026-03-27 09:30:00+02:00   1.50
1 2026-03-27 17:10:00+02:00  65.50
2 2026-03-29 00:30:00+02:00    NaN
3 2026-03-30 09:00:00+03:00   0.75
by weekday: {'Monday': 1, 'Friday': 2, 'Sunday': 1}
outside working hours: [3]
waiting: {3: 56}
```
