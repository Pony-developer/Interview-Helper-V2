In a notebook a model is a variable. For it to be useful, it has to be saved, loaded in another program and asked with whatever users send.

## Save the whole pipeline

```python
import joblib
import sklearn
from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)
joblib.dump({"model": model, "version": "2026-05-01", "sklearn": sklearn.__version__}, "model.joblib")

package = joblib.load("model.joblib")
print(package["version"], (package["model"].predict(X) == model.predict(X)).all())
```

```text
2026-05-01 True
```

- Save the **pipeline** and not the last step: the scaling and the lists of categories are part of the model.
- Next to it write the version of the library, the date, which data it was trained on, the metrics and the threshold. scikit-learn doesn't promise that a file from one version will work in another.
- **joblib is pickle**, and loading it can run any code. Open only your own files. For models from others there are safer formats, such as ONNX, `skops`, and `safetensors` for neural networks.

## Check what comes in

A model has no "I don't know". It'll give a confident number for an age of 300 years too:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
income = rng.uniform(10, 100, 500)                       # in training: thousands
repaid = (income + rng.normal(0, 15, 500) > 40).astype(int)
model = LogisticRegression().fit(income.reshape(-1, 1), repaid)
print("20 thousand:", model.predict_proba([[20]])[0, 1].round(2))
print("the same, but in hryvnias:", model.predict_proba([[20000]])[0, 1].round(2))
```

```text
20 thousand: 0.05
the same, but in hryvnias: 1.0
```

No error, just a wrong decision. So before the model there must be a check: are all the fields there, are the types right, are the numbers in a sensible range. In Python services this is done with Pydantic. What to do with a bad request (refuse, use a rule, pass to a person) is decided beforehand.

## The same features in both places

**Training/serving skew** is when features are counted differently in training and at work. The usual reasons:

- the training was in pandas, and the service was rewritten in another language;
- in training the features were taken from the warehouse for the end of the day, and the service sees the current minute;
- other units, time zone, rounding, a gap instead of a zero.

The cure is one piece of code for both. The rest is caught by a simple test: take a hundred rows from training, send them to the service and compare the probabilities.

## In a batch or on request

| | In a batch | On request |
| --- | --- | --- |
| When | at night, for everyone at once | when a user has come |
| Example | who to call tomorrow | is this payment a fraud |
| What's needed | a schedule and a table | a service that answers in milliseconds |
| Difficulty | small | features must be ready in time |

If the answer isn't needed immediately, choose the batch: it's simpler, cheaper and easy to run again. Inside a service, load the model **once**, at the start, and not for each request.

## What else there should be

- **A fallback**: if the model is silent or has crashed, there's a rule or a default answer.
- **A log**: the input, the answer, the version of the model, the time. Without it you'll explain nothing and won't retrain. Personal data is written there only as far as it's needed.
- **Tests**: the pipeline trains on a small sample; known examples get known answers; bad input gives a clear refusal.
- **A way back**: the previous version is one button away.

All this is ordinary programming. The model itself is a small box in the middle of the picture.
