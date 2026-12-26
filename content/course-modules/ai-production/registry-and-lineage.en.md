A client complains: on the 5th of March the application promised delivery in 15 minutes, and the food came in an hour and a half. Which model answered? What was it trained on? Who released it? A **registry** exists so that these questions take a minute and not a week.

## From a run to a version

A tracker has hundreds of runs. Only a few of them become candidates for a release. Such a run is **registered**: it receives a name and a number, `delivery-time/7`. From now on the version is **immutable**: if you want to correct something, it'll be an eighth one.

Along with the file a version stores:

- a link to the run: the code, the data, the settings, the metrics;
- a hash of the file itself, so that it can't be quietly replaced;
- what it expects as input and what it returns;
- who created it, who checked it, and with what result;
- limitations: "not checked for orders further than 20 km".

## Labels that move

The code of the service shouldn't contain the number 7. Otherwise each release of a model will require a release of the program. Instead the service asks for a **label** (an *alias*): `delivery-time@champion`. The label is moved from version to version, and that's what a release is:

```python
versions = {6: "trees, depth 6", 7: "trees, depth 8", 8: "a new restaurant feature"}
aliases = {"champion": 7, "challenger": 8}

def load(ref):
    name, alias = ref.split("@")
    return versions[aliases[alias]]

print("now:        ", load("delivery-time@champion"))
aliases["champion"] = 8
print("a release:  ", load("delivery-time@champion"))
aliases["champion"] = 7
print("a rollback: ", load("delivery-time@champion"))
```

```text
now:         trees, depth 8
a release:   a new restaurant feature
a rollback:  trees, depth 8
```

A rollback is as easy as a release, and doesn't need anything to be built again. The **champion** is the one that's working now, and the **challenger** is the candidate that's compared with it. MLflow used to have fixed stages, "Staging" and "Production", and they've been declared outdated in favour of exactly such labels.

But a label that can be moved is a danger too: the service may pick it up at any moment. That's why the service writes **the exact number** of the version to the log of each answer, not the label.

## The lineage

*Lineage* is a chain that can be walked in both directions:

> raw data → cleaned table → run → version → service → an answer to a client

- **Backwards**: "where did this answer come from?" Needed when somebody complains.
- **Forwards**: "where did this data go?" Needed when an error is found in a table, or a person asks for their data to be deleted: which models were trained on it?

For this it's enough that each link remembers the identifiers of the previous ones. No special product is required, but discipline is.

## Prompts are versions too

The same registry works for prompts. The version isn't only the text but **the whole set**: the prompt, the tools, the model, the parameters. A prompt that was checked with one model hasn't been checked with another.

Where to keep them:

- **in Git**: free, with review and history. Good while prompts are edited by developers;
- **in a prompt registry** (MLflow, Langfuse and others have one): needed when texts are edited by people who don't write code, and a release of the program for each comma is too expensive.

In the second case don't forget the checks: a button that changes a prompt in production without tests is a button that breaks production.

## Files that are dangerous to open

A model is often a `pickle` file, and opening it may **execute any code**. Therefore:

- take models only from your own registry and check the hash;
- for weights of networks prefer `safetensors`: it contains only numbers;
- pin down the exact version of a model from the internet and not "the latest".

This is about security, and we'll return to it in a separate module.
