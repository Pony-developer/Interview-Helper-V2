The query should return open opportunities that are **Hot** (`opportunityratingcode` 1) **or** worth more than 50 000. But it returns every open one, and even a closed one could get in.

Repair it: *open AND (hot OR big)*.
