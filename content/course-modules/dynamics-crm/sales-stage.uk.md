На формі угоди **Pipeline Phase** (`stepname`, текст) іде за **Probability** (`closeprobability`). `Contoso.Opportunity.onProbability` виконується при зміні ймовірності:

| Імовірність | Фаза |
| --- | --- |
| менше 30 | `1-Qualify` |
| 30–69 | `2-Develop` |
| 70–89 | `3-Propose` |
| 90 і більше | `4-Close` |
| порожньо | порожньо |

Від 70 **Est. Close Date** стає обов'язковою; нижче 70 — знову необов'язковою.
