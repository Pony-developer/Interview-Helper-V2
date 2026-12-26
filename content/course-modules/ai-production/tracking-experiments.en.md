"Last week I had a version with an error of 4.1 minutes. Where is it?" If the answer is "somewhere in the notebook, I think I changed the depth", then the week's work has been lost. An experiment that can't be repeated isn't an experiment but a memory.

## What to write down

Each launch of training, or each check of a prompt, is a **run**. For it to be repeatable, you need five things:

1. **the code**: a commit in Git;
2. **the data**: a version or a fingerprint of the file;
3. **the settings**: parameters, the random seed, the name of the model;
4. **the environment**: the versions of the libraries;
5. **the result**: metrics and files.

Without any of them the question "why did it get better?" has no answer: maybe it was your idea, and maybe somebody added a thousand rows to the table yesterday.

## The fingerprint of data

A name like `orders_final_v2.csv` promises nothing: the contents may have changed. A **hash** of the contents changes with every changed character, and never changes without a reason:

```python
from hashlib import sha256
import json

def fingerprint(rows):
    return sha256(json.dumps(rows, sort_keys=True).encode()).hexdigest()[:8]

orders = [{"km": 3, "minutes": 21}, {"km": 5, "minutes": 30}]
print("the first:       ", fingerprint(orders))
print("the same again:  ", fingerprint([{"minutes": 21, "km": 3}, {"km": 5, "minutes": 30}]))
print("a changed value: ", fingerprint([{"km": 3, "minutes": 22}, {"km": 5, "minutes": 30}]))
```

```text
the first:        bc0abd2d
the same again:   bc0abd2d
a changed value:  6dbcb278
```

`sort_keys=True` is important: the order of the keys doesn't change the meaning, so it mustn't change the fingerprint. For big tables they don't recount everything but keep the data in immutable parts and write down the version of the table: DVC, lakeFS, and the table formats Delta Lake and Apache Iceberg can do this.

## A tracker instead of a spreadsheet

You can keep a table by hand, for about three days. Then somebody forgets to write down a line. That's why runs are logged by the program itself. The most widespread open tool is **MLflow**:

```python
import mlflow

mlflow.set_experiment("delivery-time")
with mlflow.start_run(run_name="deeper trees"):
    mlflow.log_params({"depth": 8, "learning_rate": 0.05, "seed": 7})
    mlflow.set_tags({"git": commit, "data": fingerprint(orders)})
    model = train(orders, depth=8, learning_rate=0.05, seed=7)
    mlflow.log_metric("error_minutes", evaluate(model))
    mlflow.sklearn.log_model(model, name="model")
```

There are others too: Weights & Biases, ClearML, and trackers inside cloud platforms. The idea is the same in all of them, and in the practice you'll write a small one of your own.

## The same with prompts

For an application with an LLM, the settings of a run are different, but there are no fewer of them:

- the text of the prompt, the tools with their descriptions;
- the exact name of the model, effort, limits;
- the version of the documents if there's a search;
- the version of the **set of cases** and of the **judge**.

The last line is forgotten most often. If the judge has changed, then yesterday's 88% and today's 91% are numbers from different rulers.

## Honest comparison

- **Compare on the same data.** A metric counted on another part isn't comparable.
- **Change one thing at a time**, or else you won't know what worked.
- **Write down the failures too.** "We tried deeper trees, it got worse" saves a colleague a day.
- **A hundred attempts will find a "winner" by chance.** The more versions you try on the same test, the better the best of them looks for no reason. So keep a separate part of the data that's opened once, at the end.

```python
import numpy as np

rng = np.random.default_rng(0)
for attempts in (1, 10, 100):
    best = np.mean([max(rng.binomial(200, 0.80, attempts)) / 200 for _ in range(500)])
    print(f"{attempts:>3} equal versions, the real quality is 80%, the best on the test shows {best:.1%}")
```

```text
  1 equal versions, the real quality is 80%, the best on the test shows 79.9%
 10 equal versions, the real quality is 80%, the best on the test shows 84.4%
100 equal versions, the real quality is 80%, the best on the test shows 86.7%
```

All the versions here are the same. The "growth" is pure luck, and in real life it'll disappear on the first day.
