Show the weighted value of a deal: **estimated value × probability / 100**. `Contoso.Opportunity.weigh` runs on load and on every change of `estimatedvalue` and `closeprobability`.

Show an INFO notification such as `Weighted value: 84000`. If either column is **empty**, remove it. Mind that a probability of 0 isn't empty.
