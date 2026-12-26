A log has the time of each request to a model and the number of tokens. Turn it into a daily table and prepare features for a forecast.

- `daily(events)`: a table by days with the integer columns `requests` and `tokens`. The index is the date and is called `day`. A day without events must be there, with zeros;
- `features(days)`: a new table with three more columns. `yesterday` is yesterday's tokens; `mean_3` is the mean of tokens over the **three days before** this one (over fewer if there aren't three yet), rounded to 1 digit; `weekend` is `True` for Saturday and Sunday;
- `split_by_time(df, date)`: two tables, the rows before the date and from the date on.

The last checks change the last day to a million tokens and make sure that no feature noticed it. If they print `False`, your window includes the day itself.

## Expected output

```text
            requests  tokens
day                         
2026-05-01         2     400
2026-05-02         1     250
2026-05-03         0       0
2026-05-04         3     600
2026-05-05         1     700
2026-05-06         1      90
            requests  tokens  yesterday  mean_3  weekend
day                                                     
2026-05-01         2     400        NaN     NaN    False
2026-05-02         1     250      400.0   400.0     True
2026-05-03         0       0      250.0   325.0     True
2026-05-04         3     600        0.0   216.7    False
2026-05-05         1     700      600.0   283.3    False
2026-05-06         1      90      700.0   433.3    False
4 2 | no overlap: True
the future doesn't change the past: True
today isn't a feature of today: True
```
