On the opportunity form, the **Pipeline Phase** (`stepname`, text) follows the **Probability** (`closeprobability`). `Contoso.Opportunity.onProbability` runs when the probability changes:

| Probability | Phase |
| --- | --- |
| below 30 | `1-Qualify` |
| 30–69 | `2-Develop` |
| 70–89 | `3-Propose` |
| 90 and more | `4-Close` |
| empty | empty |

From 70 on, the **Est. Close Date** becomes required; below 70 it's optional again.
