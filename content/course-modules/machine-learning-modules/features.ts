import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const MIXED_CHECKS = py`
rng = np.random.default_rng(0)
n = 600
table = pd.DataFrame({
    "age": rng.integers(18, 80, n).astype(float),
    "income": rng.lognormal(3, 0.5, n).round(1),
    "city": rng.choice(["Kyiv", "Lviv", "Odesa"], n, p=[0.5, 0.3, 0.2]),
    "plan": rng.choice(["free", "pro"], n),
})
z = -2 + 0.05 * (table["age"] - 40) + 0.04 * table["income"] + 1.5 * (table["plan"] == "pro") - (table["city"] == "Lviv")
bought = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
table.loc[rng.random(n) < 0.1, "age"] = np.nan
table.loc[rng.random(n) < 0.1, "city"] = None
train, test = table.iloc[:450], table.iloc[450:]

model = build(["age", "income"], ["city", "plan"]).fit(train, bought[:450])
print("features:", feature_names(model))
print("scaled:", np.allclose(model[:-1].transform(train)[:, 0].mean(), 0), "| size:", model[:-1].transform(train).shape)
print("better than always one answer:", model.score(test, bought[450:]) > max(bought[450:].mean(), 1 - bought[450:].mean()) + 0.03)

new = pd.DataFrame({"age": [np.nan, 30], "income": [20.0, 20.0], "city": ["Paris", None], "plan": ["pro", "pro"]})
print("an unknown city and gaps:", model.predict_proba(new).shape)
print("strongest:", strongest(model, 2))
one = new.iloc[[1]]
print("the order of columns doesn't matter:", np.allclose(model.predict_proba(one), model.predict_proba(one[["plan", "city", "income", "age"]])))
`;

const TOPIC_CHECKS = py`
rng = np.random.default_rng(0)
PHRASES = {
    "payment": ["my card was charged twice", "please send the invoice", "the payment failed again", "I want a refund for the invoice", "why was my card declined"],
    "login": ["I can't log in", "the password reset letter doesn't come", "my account is locked", "the code for login doesn't come", "I forgot my password"],
    "delivery": ["where is my parcel", "the courier didn't come", "the parcel came broken", "change the delivery address", "the courier lost my parcel"],
}
STARTS, ENDS = ["Hello,", "Hi!", "Good day,", "Please help:", ""], ["", "Thanks!", "It's urgent.", "Waiting for an answer", "I'm very upset"]
rows = [(f"{rng.choice(STARTS)} {phrase} {rng.choice(ENDS)}".strip(), topic) for topic, phrases in PHRASES.items() for phrase in phrases for _ in range(8)]
texts, topics = [r[0] for r in rows], np.array([r[1] for r in rows])
phrase_id = np.repeat(np.arange(15), 8)

print("words:", tokens("Hello, the CARD-2 can't pay... 100%"))
print("idf:", idf(["card paid", "card lost", "card"]))
model = build().fit(texts, topics)
print(model.predict(["My card was charged, give me the invoice", "Courier where are you??", "password doesn't work"]).tolist())
for topic, words in top_words(model, 2).items():
    print(topic, words)
random_split, honest_split = scores(texts, topics, phrase_id)
print("by rows:", round(random_split, 2), "| new phrases are harder:", honest_split < random_split - 0.1)
print("unsure ones go to a person:", route(model, ["the parcel came broken", "qwerty"], 0.5))
`;

export const featuresModule: ModuleDef = {
  slug: "features",
  title: L("Features and pipelines", "Ознаки та конвеєри"),
  slides: [
    lecture("preparing-features", L("From a table to numbers: pipelines", "Від таблиці до чисел: конвеєри")),
    pyPractice({
      slug: "mixed-table",
      title: L("Practice: A pipeline for a mixed table", "Практика: Конвеєр для змішаної таблиці"),
      starter: py`import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def build(numbers, categories):
    """An untrained pipeline: preparation + LogisticRegression().
    Numbers: gaps -> median, then standardization. Categories: gaps -> "unknown", then one-hot; new values are ignored."""
    # TODO
    prepare = ColumnTransformer([("numbers", SimpleImputer(), numbers)])
    return make_pipeline(prepare, LogisticRegression())

def feature_names(model):
    """The names of the features after the preparation, without prefixes: "age", …, "city_Kyiv", …"""
    # TODO
    return []

def strongest(model, n):
    """The names of the n features with the largest weights in absolute value, the largest first."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${MIXED_CHECKS}`,
      solution: py`import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def build(numbers, categories):
    """An untrained pipeline: preparation + LogisticRegression().
    Numbers: gaps -> median, then standardization. Categories: gaps -> "unknown", then one-hot; new values are ignored."""
    prepare = ColumnTransformer(
        [
            ("numbers", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numbers),
            ("categories", make_pipeline(
                SimpleImputer(strategy="constant", fill_value="unknown"),
                OneHotEncoder(handle_unknown="ignore", sparse_output=False),
            ), categories),
        ],
        verbose_feature_names_out=False,
    )
    return make_pipeline(prepare, LogisticRegression())

def feature_names(model):
    """The names of the features after the preparation, without prefixes: "age", …, "city_Kyiv", …"""
    return model[0].get_feature_names_out().tolist()

def strongest(model, n):
    """The names of the n features with the largest weights in absolute value, the largest first."""
    names, weights = feature_names(model), np.abs(model[-1].coef_[0])
    return [names[i] for i in np.argsort(-weights)[:n]]

# ---- Checks: don't change the code below ----${MIXED_CHECKS}`,
      expectedOutput: "features: ['age', 'income', 'city_Kyiv', 'city_Lviv', 'city_Odesa', 'city_unknown', 'plan_free', 'plan_pro']\nscaled: True | size: (450, 8)\nbetter than always one answer: True\nan unknown city and gaps: (2, 2)\nstrongest: ['age', 'city_Lviv']\nthe order of columns doesn't matter: True\n",
    }),
    lecture("feature-engineering", L("Creating features", "Створення ознак")),
    pyPractice({
      slug: "ticket-topics",
      title: L("Practice: Sort tickets by topic", "Практика: Розкладіть звернення за темами"),
      starter: py`import math
import re
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold, StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline

def tokens(text):
    """Words in small letters: runs of two or more letters a–z, with an apostrophe allowed inside."""
    # TODO
    return []

def idf(texts):
    """{word: ln((1 + n) / (1 + in how many texts it occurs)) + 1}, 2 digits, the words in alphabetical order."""
    # TODO
    return {}

def build():
    """An untrained pipeline: TfidfVectorizer with your tokens as the tokenizer, and LogisticRegression(C=10)."""
    # TODO
    return make_pipeline(TfidfVectorizer(max_features=1), LogisticRegression())

def top_words(model, n):
    """{topic: a list of the n words with the largest weights, the largest first}"""
    # TODO
    return {}

def scores(texts, topics, groups):
    """Two mean accuracies of build(): StratifiedKFold(5) shuffled with random_state=0, and GroupKFold(5) by groups."""
    # TODO
    return 0.0, 0.0

def route(model, texts, limit):
    """For each text its topic, or "person" if the largest probability is below the limit."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${TOPIC_CHECKS}`,
      solution: py`import math
import re
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold, StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline

def tokens(text):
    """Words in small letters: runs of two or more letters a–z, with an apostrophe allowed inside."""
    return [word for word in re.findall(r"[a-z]+(?:'[a-z]+)*", text.lower()) if len(word) > 1]

def idf(texts):
    """{word: ln((1 + n) / (1 + in how many texts it occurs)) + 1}, 2 digits, the words in alphabetical order."""
    documents = [set(tokens(text)) for text in texts]
    words = sorted(set().union(*documents))
    return {w: round(math.log((1 + len(texts)) / (1 + sum(w in d for d in documents))) + 1, 2) for w in words}

def build():
    """An untrained pipeline: TfidfVectorizer with your tokens as the tokenizer, and LogisticRegression(C=10)."""
    return make_pipeline(TfidfVectorizer(tokenizer=tokens, token_pattern=None), LogisticRegression(C=10))

def top_words(model, n):
    """{topic: a list of the n words with the largest weights, the largest first}"""
    words = model[0].get_feature_names_out()
    return {str(topic): words[np.argsort(-weights)[:n]].tolist() for topic, weights in zip(model.classes_, model[-1].coef_)}

def scores(texts, topics, groups):
    """Two mean accuracies of build(): StratifiedKFold(5) shuffled with random_state=0, and GroupKFold(5) by groups."""
    by_rows = cross_val_score(build(), texts, topics, cv=StratifiedKFold(5, shuffle=True, random_state=0))
    by_groups = cross_val_score(build(), texts, topics, cv=GroupKFold(5), groups=groups)
    return float(by_rows.mean()), float(by_groups.mean())

def route(model, texts, limit):
    """For each text its topic, or "person" if the largest probability is below the limit."""
    chances = model.predict_proba(texts)
    return [str(model.classes_[row.argmax()]) if row.max() >= limit else "person" for row in chances]

# ---- Checks: don't change the code below ----${TOPIC_CHECKS}`,
      expectedOutput: "words: ['hello', 'the', 'card', \"can't\", 'pay']\nidf: {'card': 1.0, 'lost': 1.69, 'paid': 1.69}\n['payment', 'delivery', 'login']\ndelivery ['parcel', 'courier']\nlogin ['password', \"doesn't\"]\npayment ['invoice', 'was']\nby rows: 1.0 | new phrases are harder: True\nunsure ones go to a person: ['delivery', 'person']\n",
    }),
    quiz("features-quiz", L("Quiz: Features and pipelines", "Квіз: Ознаки та конвеєри"), [
      q(
        "label-order",
        L("Cities are encoded as Kyiv = 0, Lviv = 1, Odesa = 2 for a logistic regression. What's bad?", "Міста закодовано для логістичної регресії як Київ = 0, Львів = 1, Одеса = 2. Що погано?"),
        [
          L("The model will think that Odesa is twice Lviv", "Модель вважатиме, що Одеса — це два Львови"),
          L("Whole numbers aren't allowed", "Цілі числа заборонені"),
          L("Zero will be taken as a gap", "Нуль сприйметься як пропуск"),
          L("Nothing, it's the usual way", "Нічого, це звичний спосіб"),
        ],
        "a",
        L("Such an order doesn't exist. For linear models use one-hot; trees suffer less, since they can cut the numbers into parts", "Такого порядку не існує. Для лінійних моделей беріть one-hot; дерева страждають менше, бо можуть розрізати числа на частини"),
      ),
      q(
        "unknown-category",
        L("At work a city came that wasn't in the training data. What should the pipeline do?", "У роботі з'явилося місто, якого не було в навчальних даних. Що має зробити конвеєр?"),
        [
          L("Fail with an error", "Впасти з помилкою"),
          L("Add a new column to the model", "Додати до моделі новий стовпець"),
          L("Replace it with the most similar name", "Замінити найсхожішою назвою"),
          L("Give zeros in all the columns of the city", "Дати нулі в усіх стовпцях міста"),
        ],
        "d",
        L("That's `handle_unknown=\"ignore\"`. The number of features is fixed by training. And count such cases: if there are many, it's time to retrain", "Це `handle_unknown=\"ignore\"`. Кількість ознак зафіксовано навчанням. І рахуйте такі випадки: якщо їх багато, час навчати наново"),
      ),
      q(
        "scale-who",
        L("Which model doesn't need features scaled?", "Якій моделі не потрібне масштабування ознак?"),
        [L("K nearest neighbours", "K найближчих сусідів"), L("A random forest", "Випадковому лісу"), L("Ridge regression", "Гребеневій регресії"), L("A neural network", "Нейронній мережі")],
        "b",
        L("A tree only compares a feature with a threshold, so the scale changes nothing. The others compare distances or weights", "Дерево лише порівнює ознаку з порогом, тож масштаб нічого не змінює. Решта порівнює відстані або ваги"),
      ),
      q(
        "hour",
        L("How do you give a linear model the hour of the day?", "Як передати лінійній моделі годину доби?"),
        [
          L("As a number from 0 to 23, standardized like the others", "Числом від 0 до 23, стандартизованим, як і решта ознак"),
          L("As text", "Текстом"),
          L("As the sine and cosine of the angle on the clock", "Синусом і косинусом кута на годиннику"),
          L("It's better to leave it out", "Краще не давати взагалі"),
        ],
        "c",
        L("Then 23:00 and 0:00 are neighbours. One-hot by parts of the day is also good", "Тоді 23:00 і 0:00 — сусіди. Добре підійде й one-hot за частинами доби"),
      ),
      q(
        "target-enc",
        L("Each category was replaced with the mean of the target over the whole table. What will happen?", "Кожну категорію замінили середнім цільової змінної за всією таблицею. Що станеться?"),
        [
          L("The answer leaks into the feature, most of all for rare categories", "Відповідь протече в ознаку, найбільше в рідкісних категоріях"),
          L("Nothing bad, it's the standard way", "Нічого поганого, це стандартний спосіб"),
          L("The model will become slower", "Модель сповільниться"),
          L("The gaps will disappear", "Зникнуть пропуски"),
        ],
        "a",
        L("If a category occurs once, its \"mean\" is the answer of that very row. `TargetEncoder` in scikit-learn computes it on other folds and smooths it", "Якщо категорія трапляється раз, її «середнє» — це відповідь саме того рядка. `TargetEncoder` у scikit-learn рахує його на інших частинах і згладжує"),
      ),
      q(
        "tfidf",
        L("Which word gets the largest TF-IDF weight in a text?", "Яке слово отримає найбільшу вагу TF-IDF у тексті?"),
        [
          L("The one that's most frequent in the whole collection", "Те, що трапляється найчастіше в усій колекції"),
          L("The longest one", "Найдовше"),
          L("The first one in the text", "Перше в тексті"),
          L("Frequent here and rare in the other texts", "Часте тут і рідкісне в інших текстах"),
        ],
        "d",
        L("TF is how often it's in this text, IDF is how rarely it occurs in the collection. So \"the\" weighs little by itself", "TF — як часто воно в цьому тексті, IDF — як рідко трапляється в колекції. Тож «the» саме собою важить мало"),
      ),
    ]),
  ],
};
