import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const FLATS_CHECKS = py`
rng = np.random.default_rng(1)
n = 300
flats = pd.DataFrame({"area": rng.uniform(25, 120, n).round(), "km": rng.uniform(0, 15, n).round(1), "year": rng.integers(1960, 2026, n)})
flats["price"] = (15 + 1.3 * flats["area"] - 2.5 * flats["km"] + 0.2 * (flats["year"] - 1990) + rng.normal(0, 6, n)).round(1)
train, test = flats.iloc[:225], flats.iloc[225:]

print(metrics([10, 20, 30], [12, 20, 24]))
print("the mean as an answer:", metrics(test["price"], np.full(len(test), train["price"].mean())))
for columns in (["area"], ["area", "km"], ["area", "km", "year"]):
    model = fit(train, columns)
    print(columns, metrics(test["price"], model.predict(test[columns])))

parts = explain(model, test.iloc[0][columns])
print(parts)
print("the parts give the prediction:", abs(sum(parts.values()) - model.predict(test.iloc[[0]][columns])[0]) < 0.1)
print("largest errors:", worst(test, model.predict(test[columns]), 2).shape, bool(worst(test, model.predict(test[columns]), 2)["error"].abs().is_monotonic_decreasing))
`;

const RIDGE_CHECKS = py`
rng = np.random.default_rng(2)
X = rng.normal(size=(60, 20)) * rng.uniform(0.1, 30, 20) + 5
true = np.r_[3.0, -2.0, 1.0, np.zeros(17)] / X.std(axis=0)
y = X @ true + 10 + rng.normal(0, 2, 60)
X_train, y_train, X_test, y_test = X[:30], y[:30], X[30:], y[30:]

for alpha in (0.1, 10, 1000):
    mine = MyRidge(alpha).fit(X_train, y_train)
    theirs = make_pipeline(StandardScaler(), Ridge(alpha=alpha)).fit(X_train, y_train)
    print(f"alpha {alpha:>6}: length of the weights {np.linalg.norm(mine.weights):.2f},",
          "same as scikit-learn:", np.allclose(mine.predict(X_test), theirs.predict(X_test)))
print("with a huge alpha the answer is the mean:", np.allclose(MyRidge(1e12).fit(X_train, y_train).predict(X_test), y_train.mean()))

scores = errors(X_train, y_train, X_test, y_test, [0, 1, 10, 100, 1000])
print(scores)
print("best:", min(scores, key=scores.get))
print("another scale of a column changes nothing:", np.allclose(
    MyRidge(10).fit(X_train * 100, y_train).predict(X_test * 100), MyRidge(10).fit(X_train, y_train).predict(X_test)))
`;

export const regressionModule: ModuleDef = {
  slug: "regression",
  title: L("Regression: predicting a number", "Регресія: передбачити число"),
  slides: [
    lecture("linear-regression", L("Linear regression and its errors", "Лінійна регресія та її помилки")),
    pyPractice({
      slug: "flat-prices",
      title: L("Practice: Prices of flats", "Практика: Ціни квартир"),
      starter: py`import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

def metrics(y, predicted):
    """{"mae": …, "rmse": …, "r2": …}, rounded to 2 digits. Without sklearn.metrics."""
    # TODO
    return {}

def fit(train, columns):
    """A linear regression of the price on the columns."""
    # TODO
    return LinearRegression().fit(train[columns] * 0, train["price"])

def explain(model, row):
    """{"base": the intercept, column: weight · value, …}, rounded to 1 digit. row is a Series."""
    # TODO
    return {"base": 0.0}

def worst(test, predicted, n):
    """The n rows with the largest absolute error, the largest first, with the column error = price − predicted."""
    # TODO
    return test.assign(error=0.0)

# ---- Checks: don't change the code below ----${FLATS_CHECKS}`,
      solution: py`import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

def metrics(y, predicted):
    """{"mae": …, "rmse": …, "r2": …}, rounded to 2 digits. Without sklearn.metrics."""
    y, predicted = np.asarray(y, float), np.asarray(predicted, float)
    error = y - predicted
    mse = np.mean(error**2)
    values = {"mae": np.mean(np.abs(error)), "rmse": np.sqrt(mse), "r2": 1 - mse / np.mean((y - y.mean()) ** 2)}
    return {name: round(float(value), 2) for name, value in values.items()}

def fit(train, columns):
    """A linear regression of the price on the columns."""
    return LinearRegression().fit(train[columns], train["price"])

def explain(model, row):
    """{"base": the intercept, column: weight · value, …}, rounded to 1 digit. row is a Series."""
    parts = {"base": round(float(model.intercept_), 1)}
    for name, weight in zip(row.index, model.coef_):
        parts[name] = round(float(weight * row[name]), 1)
    return parts

def worst(test, predicted, n):
    """The n rows with the largest absolute error, the largest first, with the column error = price − predicted."""
    table = test.assign(error=test["price"] - predicted)
    return table.sort_values("error", key=abs, ascending=False).head(n)

# ---- Checks: don't change the code below ----${FLATS_CHECKS}`,
      expectedOutput: "{'mae': 2.67, 'rmse': 3.65, 'r2': 0.8}\nthe mean as an answer: {'mae': 36.47, 'rmse': 41.25, 'r2': -0.07}\n['area'] {'mae': 9.5, 'rmse': 11.72, 'r2': 0.91}\n['area', 'km'] {'mae': 5.96, 'rmse': 7.66, 'r2': 0.96}\n['area', 'km', 'year'] {'mae': 5.12, 'rmse': 6.32, 'r2': 0.97}\n{'base': -420.4, 'area': 118.2, 'km': -16.5, 'year': 441.4}\nthe parts give the prediction: True\nlargest errors: (2, 5) True\n",
    }),
    lecture("regularization", L("Overfitting and regularization", "Перенавчання та регуляризація")),
    pyPractice({
      slug: "ridge-by-hand",
      title: L("Practice: Write ridge regression", "Практика: Напишіть гребеневу регресію"),
      starter: py`import numpy as np
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

class MyRidge:
    """Ridge regression on standardized features."""

    def __init__(self, alpha):
        self.alpha = alpha

    def fit(self, X, y):
        """Remember mean, scale (of the training columns), base (the mean of y) and weights:
        (ZᵀZ + αI)·w = Zᵀ(y − base), where Z are the standardized features."""
        # TODO
        self.weights = np.zeros(X.shape[1])
        return self

    def predict(self, X):
        # TODO
        return np.zeros(len(X))

def errors(X_train, y_train, X_test, y_test, alphas):
    """{alpha: RMSE on the test}, rounded to 2 digits."""
    # TODO
    return {alpha: 0.0 for alpha in alphas}

# ---- Checks: don't change the code below ----${RIDGE_CHECKS}`,
      solution: py`import numpy as np
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

class MyRidge:
    """Ridge regression on standardized features."""

    def __init__(self, alpha):
        self.alpha = alpha

    def fit(self, X, y):
        """Remember mean, scale (of the training columns), base (the mean of y) and weights:
        (ZᵀZ + αI)·w = Zᵀ(y − base), where Z are the standardized features."""
        self.mean, self.scale, self.base = X.mean(axis=0), X.std(axis=0), y.mean()
        Z = (X - self.mean) / self.scale
        self.weights = np.linalg.solve(Z.T @ Z + self.alpha * np.eye(Z.shape[1]), Z.T @ (y - self.base))
        return self

    def predict(self, X):
        return (X - self.mean) / self.scale @ self.weights + self.base

def errors(X_train, y_train, X_test, y_test, alphas):
    """{alpha: RMSE on the test}, rounded to 2 digits."""
    result = {}
    for alpha in alphas:
        predicted = MyRidge(alpha).fit(X_train, y_train).predict(X_test)
        result[alpha] = round(float(np.sqrt(np.mean((y_test - predicted) ** 2))), 2)
    return result

# ---- Checks: don't change the code below ----${RIDGE_CHECKS}`,
      expectedOutput: "alpha    0.1: length of the weights 4.17, same as scikit-learn: True\nalpha     10: length of the weights 2.72, same as scikit-learn: True\nalpha   1000: length of the weights 0.13, same as scikit-learn: True\nwith a huge alpha the answer is the mean: True\n{0: 2.68, 1: 2.44, 10: 2.33, 100: 3.05, 1000: 3.5}\nbest: 10\nanother scale of a column changes nothing: True\n",
    }),
    quiz("regression-quiz", L("Quiz: Regression", "Квіз: Регресія"), [
      q(
        "r2-negative",
        L("R² on the test is −0.3. What does it mean?", "R² на тесті дорівнює −0,3. Що це означає?"),
        [
          L("There's an error in the formula: a square can't be negative", "У формулі помилка: квадрат не буває від'ємним"),
          L("The model explains 30% of the variance", "Модель пояснює 30% дисперсії"),
          L("The model is worse than answering with the mean", "Модель гірша за відповідь середнім"),
          L("The relation is inverse", "Зв'язок обернений"),
        ],
        "c",
        L("R² compares the squared error with that of the mean: 1 is perfect, 0 is as good as the mean, and below there's no limit", "R² порівнює квадратичну помилку з помилкою середнього: 1 — ідеально, 0 — як середнє, а вниз межі немає"),
      ),
      q(
        "mae-rmse",
        L("Two models have the same MAE, but the second has a much larger RMSE. What does it tell?", "Дві моделі мають однаковий MAE, але RMSE другої значно більший. Про що це каже?"),
        [
          L("The second one sometimes makes very large mistakes", "Друга інколи помиляється дуже сильно"),
          L("The second one is wrong more often, though by the same amounts", "Друга помиляється частіше, хоча й на такі самі величини"),
          L("The second one always predicts too much", "Друга завжди передбачає забагато"),
          L("The first one has more features", "Перша має більше ознак"),
        ],
        "a",
        L("Squaring makes large errors heavy. If one mistake of 100 is worse for you than ten of 10, look at RMSE", "Квадрат робить великі помилки важкими. Якщо одна помилка на 100 для вас гірша за десять по 10, дивіться на RMSE"),
      ),
      q(
        "coef",
        L("The weight of `rooms` in a model of prices is negative, though flats with more rooms cost more. Why?", "Вага `rooms` у моделі цін від'ємна, хоча квартири з більшою кількістю кімнат дорожчі. Чому?"),
        [
          L("The model has been trained badly", "Модель погано навчена"),
          L("The data has a mistake in the sign", "У даних помилка у знаку"),
          L("Linear models can't handle whole numbers", "Лінійні моделі не працюють із цілими числами"),
          L("The area is there too, and at the same area more rooms are worse", "Є ще й площа, а за однакової площі більше кімнат — гірше"),
        ],
        "d",
        L("A weight shows the effect of a feature while the others are fixed. With correlated features it can't be read separately", "Вага показує вплив ознаки за незмінних решти. Для пов'язаних ознак її не можна читати окремо"),
      ),
      q(
        "overfit-signs",
        L("The error is 2 on the training data and 40 on the test. What helps?", "Помилка на навчальних даних 2, а на тесті 40. Що допоможе?"),
        [
          L("More features and a higher degree of the polynomial", "Більше ознак і вищий степінь многочлена"),
          L("More data or stronger regularization", "Більше даних або сильніша регуляризація"),
          L("Longer training", "Довше навчання"),
          L("A smaller test set", "Менший тестовий набір"),
        ],
        "b",
        L("It's overfitting: the model has learned the noise. It needs to be simplified or given more examples", "Це перенавчання: модель вивчила шум. Її треба спростити або дати більше прикладів"),
      ),
      q(
        "lasso",
        L("How does Lasso differ from Ridge?", "Чим Lasso відрізняється від Ridge?"),
        [
          L("Lasso makes some weights exactly zero", "Lasso робить частину ваг точно нульовими"),
          L("Lasso doesn't need scaling of features", "Lasso не потребує масштабування ознак"),
          L("Lasso is only for classification", "Lasso лише для класифікації"),
          L("Lasso has no parameters", "Lasso не має параметрів"),
        ],
        "a",
        L("So it chooses features by itself. Ridge makes all the weights smaller, but keeps them", "Тож він сам добирає ознаки. Ridge зменшує всі ваги, але лишає їх"),
      ),
      q(
        "extrapolate",
        L("A linear model learned on flats from 25 to 120 m². It's asked about a castle of 4000 m². What will happen?", "Лінійна модель вчилася на квартирах від 25 до 120 м². Її питають про замок на 4000 м². Що станеться?"),
        [
          L("It will raise an error", "Вона кине помилку"),
          L("It will return the mean price", "Вона поверне середню ціну"),
          L("It will say that there were no such examples in training", "Вона скаже, що таких прикладів у навчанні не було"),
          L("It will confidently continue the line", "Вона впевнено продовжить пряму"),
        ],
        "d",
        L("A model doesn't know the limits of its experience. Check yourself that the inputs are within the training range", "Модель не знає меж свого досвіду. Самі перевіряйте, що входи в межах навчального діапазону"),
      ),
    ]),
  ],
};
