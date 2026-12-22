The number of connectives in your answer is limited, so rewriting the condition in the same length won't do. A path that works nearly every time:

1. push negations inwards with De Morgan;
2. factor out what repeats;
3. look for `x && !x`, `x || !x` and absorption.

Your answer is compared with the original for all combinations of values. If it's wrong, you'll see a case in which the two differ.
