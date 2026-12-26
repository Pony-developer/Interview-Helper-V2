import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const RETRY_CHECKS = py`
print({k: round(v, 4) for k, v in attempts(0.7, 3).items()})
print({k: round(v, 4) for k, v in attempts(1.0, 3).items()})

spread = attempts(0.7, 3)
print("total:", round(sum(spread.values()), 10))
print("expected:", round(expectation(spread), 4), "std:", round(variance(spread) ** 0.5, 4))
print("dice:", expectation({n: 1 / 6 for n in range(1, 7)}), round(variance({n: 1 / 6 for n in range(1, 7)}), 4))

rng = np.random.default_rng(42)
for n in (100, 10_000, 1_000_000):
    mean, error = simulate(0.7, 3, n, rng)
    print(n, "requests:", round(mean, 3), "+-", round(error, 4), "| within 3 errors:", bool(abs(mean - expectation(spread)) < 3 * error))
`;

const SAMPLER_CHECKS = py`
tokens = ["Paris", "London", "Rome", "a", "banana"]
logits = np.array([4.0, 2.5, 2.0, 1.0, -3.0])

for t in (0.5, 1.0, 2.0):
    print("temperature", t, probabilities(logits, t).round(3))
print("greedy", probabilities(logits, 0))
print("huge logits", probabilities(np.array([1000.0, 999.0]), 1.0).round(3))

p = probabilities(logits, 1.0)
print("top 2", keep_top_k(p, 2).round(3))
print("top p 0.9", keep_top_p(p, 0.9).round(3))
print("top p 0.1", keep_top_p(p, 0.1).round(3))
print("shuffled", keep_top_p(np.array([0.05, 0.5, 0.15, 0.3]), 0.75).round(3))

print([tokens[sample(p, u)] for u in (0.0, 0.7, 0.8, 0.95, 0.9999)])
rng = np.random.default_rng(0)
counts = np.bincount([sample(p, u) for u in rng.random(20_000)], minlength=5) / 20_000
print("frequencies are close:", bool(np.abs(counts - p).max() < 0.01))
`;

export const distributionsModule: ModuleDef = {
  slug: "distributions",
  title: L("Random variables and distributions", "Випадкові величини та розподіли"),
  slides: [
    lecture("random-variables", L("Mean, variance and correlation", "Середнє, дисперсія та кореляція")),
    pyPractice({
      slug: "retry-cost",
      title: L("Practice: How much do retries cost?", "Практика: Скільки коштують повтори?"),
      starter: py`import numpy as np

def attempts(p, limit):
    """{number of attempts: probability}, if each succeeds with probability p and we stop after \`limit\`."""
    # TODO
    return {1: 1.0}

def expectation(distribution):
    """E[X] = Σ x·P(x)"""
    # TODO
    return 0

def variance(distribution):
    """Var[X] = E[(X − E[X])²]"""
    # TODO
    return 0

def simulate(p, limit, n, rng):
    """Play n requests. Return the mean number of attempts and its standard error, s / √n."""
    success = rng.random((n, limit)) < p
    # TODO: in every row find the number of attempts that were made
    made = np.ones(n)
    return made.mean(), made.std(ddof=1) / np.sqrt(n)

# ---- Checks: don't change the code below ----${RETRY_CHECKS}`,
      solution: py`import numpy as np

def attempts(p, limit):
    """{number of attempts: probability}, if each succeeds with probability p and we stop after \`limit\`."""
    result = {k: (1 - p) ** (k - 1) * p for k in range(1, limit)}
    result[limit] = (1 - p) ** (limit - 1)
    return result

def expectation(distribution):
    """E[X] = Σ x·P(x)"""
    return sum(x * p for x, p in distribution.items())

def variance(distribution):
    """Var[X] = E[(X − E[X])²]"""
    mean = expectation(distribution)
    return sum((x - mean) ** 2 * p for x, p in distribution.items())

def simulate(p, limit, n, rng):
    """Play n requests. Return the mean number of attempts and its standard error, s / √n."""
    success = rng.random((n, limit)) < p
    success[:, -1] = True
    made = success.argmax(axis=1) + 1
    return made.mean(), made.std(ddof=1) / np.sqrt(n)

# ---- Checks: don't change the code below ----${RETRY_CHECKS}`,
      expectedOutput: "{1: 0.7, 2: 0.21, 3: 0.09}\n{1: 1.0, 2: 0.0, 3: 0.0}\ntotal: 1.0\nexpected: 1.39 std: 0.6465\ndice: 3.5 2.9167\n100 requests: 1.43 +- 0.0714 | within 3 errors: True\n10000 requests: 1.396 +- 0.0065 | within 3 errors: True\n1000000 requests: 1.39 +- 0.0006 | within 3 errors: True\n",
    }),
    lecture("common-distributions", L("Distributions you'll meet", "Розподіли, які ви зустрінете")),
    lecture("softmax-sampling", L("Softmax, temperature and sampling", "Softmax, температура та семплювання")),
    pyPractice({
      slug: "token-sampler",
      title: L("Practice: Choose the next token", "Практика: Оберіть наступний токен"),
      starter: py`import numpy as np

def probabilities(logits, temperature):
    """softmax(logits / temperature). Temperature 0 puts everything on the largest logit."""
    # TODO
    return np.full(len(logits), 1 / len(logits))

def keep_top_k(p, k):
    """Keep the k most probable tokens, set the others to 0, and make the sum 1 again."""
    # TODO
    return p

def keep_top_p(p, top_p):
    """Keep the smallest set of the most probable tokens whose sum is at least top_p."""
    # TODO
    return p

def sample(p, u):
    """The token number for a random u from [0, 1): the first whose cumulative sum is greater than u."""
    # TODO
    return 0

# ---- Checks: don't change the code below ----${SAMPLER_CHECKS}`,
      solution: py`import numpy as np

def probabilities(logits, temperature):
    """softmax(logits / temperature). Temperature 0 puts everything on the largest logit."""
    if temperature == 0:
        return np.eye(len(logits))[np.argmax(logits)]
    z = logits / temperature
    e = np.exp(z - z.max())
    return e / e.sum()

def keep_top_k(p, k):
    """Keep the k most probable tokens, set the others to 0, and make the sum 1 again."""
    kept = np.zeros_like(p)
    best = np.argsort(-p)[:k]
    kept[best] = p[best]
    return kept / kept.sum()

def keep_top_p(p, top_p):
    """Keep the smallest set of the most probable tokens whose sum is at least top_p."""
    total = np.cumsum(np.sort(p)[::-1])
    return keep_top_k(p, int(np.argmax(total >= top_p)) + 1)

def sample(p, u):
    """The token number for a random u from [0, 1): the first whose cumulative sum is greater than u."""
    return int(np.argmax(np.cumsum(p) > u))

# ---- Checks: don't change the code below ----${SAMPLER_CHECKS}`,
      expectedOutput: "temperature 0.5 [0.934 0.047 0.017 0.002 0.   ]\ntemperature 1.0 [0.71  0.158 0.096 0.035 0.001]\ntemperature 2.0 [0.478 0.226 0.176 0.107 0.014]\ngreedy [1. 0. 0. 0. 0.]\nhuge logits [0.731 0.269]\ntop 2 [0.818 0.182 0.    0.    0.   ]\ntop p 0.9 [0.736 0.164 0.1   0.    0.   ]\ntop p 0.1 [1. 0. 0. 0. 0.]\nshuffled [0.    0.625 0.    0.375]\n['Paris', 'Paris', 'London', 'Rome', 'banana']\nfrequencies are close: True\n",
    }),
    quiz("distributions-quiz", L("Quiz: Random variables and distributions", "Квіз: Випадкові величини та розподіли"), [
      q(
        "expectation",
        L("90% of answers cost $0.01 and 10% cost $0.20. What is the expected cost of an answer?", "90% відповідей коштують $0,01, а 10% — $0,20. Яка очікувана ціна відповіді?"),
        [L("$0.105", "$0,105"), L("$0.029", "$0,029"), L("$0.01", "$0,01"), L("$0.21", "$0,21")],
        "b",
        L("0.9 · 0.01 + 0.1 · 0.20. The rare expensive answers make up most of the bill", "0,9 · 0,01 + 0,1 · 0,20. Більшу частину рахунку складають рідкісні дорогі відповіді"),
      ),
      q(
        "std",
        L("Why is the standard deviation used more often than the variance in reports?", "Чому у звітах частіше вказують стандартне відхилення, а не дисперсію?"),
        [
          L("It's always smaller", "Воно завжди менше"),
          L("It has the same units as the data", "Воно має ті самі одиниці, що й дані"),
          L("It ignores outliers", "Воно не зважає на викиди"),
          L("It can be negative", "Воно може бути від'ємним"),
        ],
        "b",
        L("The variance of seconds is in seconds squared. The root brings it back", "Дисперсія секунд вимірюється в секундах у квадраті. Корінь повертає секунди"),
      ),
      q(
        "correlation",
        L("The correlation of two quantities is 0. What follows?", "Кореляція двох величин дорівнює 0. Що з цього випливає?"),
        [
          L("They're independent", "Вони незалежні"),
          L("There's no linear relation", "Лінійного зв'язку немає"),
          L("They're equal", "Вони рівні"),
          L("One causes the other", "Одна спричиняє іншу"),
        ],
        "b",
        L("There may be a curved relation: for y = x² around zero the correlation is 0. And a high correlation isn't yet a cause", "Зв'язок може бути криволінійним: для y = x² довкола нуля кореляція 0. А висока кореляція ще не означає причини"),
      ),
      q(
        "clt",
        L("What does the central limit theorem say?", "Що каже центральна гранична теорема?"),
        [
          L("All data is normally distributed", "Усі дані розподілені нормально"),
          L("Means of many independent values are nearly normal", "Середні багатьох незалежних значень майже нормальні"),
          L("Large samples have no outliers", "У великих вибірках немає викидів"),
          L("The mean equals the median", "Середнє дорівнює медіані"),
        ],
        "b",
        L("The data itself may have any shape with a finite variance. That's why the normal distribution appears in confidence intervals", "Самі дані можуть мати будь-яку форму зі скінченною дисперсією. Тому нормальний розподіл і з'являється в довірчих інтервалах"),
      ),
      q(
        "temperature",
        L("What does a higher temperature do to the next token?", "Що вища температура робить із вибором наступного токена?"),
        [
          L("Makes the model smarter", "Робить модель розумнішою"),
          L("Evens out the probabilities", "Вирівнює ймовірності"),
          L("Always takes the best token", "Завжди бере найкращий токен"),
          L("Makes the answer longer", "Подовжує відповідь"),
        ],
        "b",
        L("Rare tokens get more chances, so there's more variety and more mistakes. Near 0 it's almost always the best token", "Рідкісні токени отримують більше шансів, тож більше і розмаїття, і помилок. Біля 0 це майже завжди найкращий токен"),
      ),
      q(
        "softmax-shift",
        L("You add 100 to every logit. How does softmax change?", "Ви додали 100 до кожного логіта. Як зміниться softmax?"),
        [L("It doesn't change", "Не зміниться"), L("Everything grows 100 times", "Усе зросте в 100 разів"), L("The probabilities even out", "Імовірності вирівняються"), L("The largest becomes 1", "Найбільша стане 1")],
        "a",
        L("The factor e¹⁰⁰ is cancelled. Only the differences matter, so code subtracts the maximum to avoid overflow", "Множник e¹⁰⁰ скорочується. Важливі лише різниці, тож код віднімає максимум, щоб уникнути переповнення"),
      ),
    ]),
  ],
};
