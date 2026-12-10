The table `alerts` records incidents: when the problem started, when monitoring noticed it, when an engineer reacted and when service was restored.

Prepare figures for the quarterly review: **one row per severity**, sorted by severity.

| Column | Meaning |
| --- | --- |
| `severity` | severity |
| `incidents` | how many incidents |
| `mttd` | average minutes from `started_at` to `detected_at` |
| `mtta` | average minutes from `detected_at` to `acknowledged_at` |
| `mttr` | average minutes from `started_at` to `restored_at` |
| `after_deploy_pct` | percent of incidents that began within **30 minutes** (inclusive) after some deployment **of the same service** |

Round all four figures to whole numbers.
