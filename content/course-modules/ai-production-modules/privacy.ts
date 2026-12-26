import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const VAULT_HEAD = py`import re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]*\w")
PHONE = re.compile(r"\+?\(?\d[\d ()-]{8,}\d")
TOKEN = re.compile(r"<(NAME|EMAIL|PHONE)_(\d+)>")
`;

const VAULT_CHECKS = py`
sent = []
def model(text):
    sent.append(text)
    if "write" in text:
        return "Dear <NAME_1>, we've written to <EMAIL_1>. A copy is with <NAME_7>."
    if "PHONE" in text:
        return "We'll call <PHONE_1>."
    return "Good afternoon, <NAME_1>!"

vault = Vault(["Olha", "Olha Koval", "Taras"])
print(vault.hide("I'm Olha Koval, my friend is Taras. Call 067 123 45 67 or +38 (050) 765-43-21, not 1042."))
print(vault.hide("OLHA KOVAL here again: +380671234567, taras too, and Olha. Tarasenko is someone else."))
print(vault.reveal("<NAME_1>, <NAME_2>: <PHONE_1>; <PHONE_2> <PHONE_9>"))
print("--- a conversation")
vault = Vault(["Olha Koval"])
print(vault.ask("Hello, I'm Olha Koval", model))
print(vault.ask("Please write to Olha.K@example.com (or to olha.k@EXAMPLE.com)", model))
print(vault.ask("And what's the number <PHONE_1>?", model))
print("the model saw:", *sent, sep="\n  ")
print("--- a log")
vault.hide("My number is 067-123-45-67")
for text in ("order 1042 is late", "olha koval called", "a call to +38 067 1234567, a letter to olha.k@example.com", "<NAME_1> called"):
    print(vault.leftovers(text), "<-", text)
vault.forget()
print("forgotten:", vault.reveal("<NAME_1>"), vault.leftovers("olha koval"), vault.hide("olha koval"))
`;

const FAIR_HEAD = py`from collections import namedtuple
from math import sqrt

Row = namedtuple("Row", "group experience approved good")
`;

const FAIR_CHECKS = py`
def people(group, experience, n, approved, good=None):
    """n people, the first of whom are approved; those approved paid more often."""
    good = round(n * 0.8) if good is None else good
    return [Row(group, experience, number < approved, number < good) for number in range(n)]

simple = people("young", "new", 40, 20, 30) + people("old", "new", 50, 40, 30) + people("teen", "new", 5, 0, 5)
print("rates:", rates(simple))
print("impact:", impact(simple), impact(simple, minimum=5), impact(simple, minimum=45), "| small:", small(simple))
print("nobody approved:", impact(people("a", "new", 30, 0) + people("b", "new", 30, 0)))
print("difference:", difference(simple, "young", "old"), difference(simple, "old", "young"), difference(people("a", "new", 30, 0) + people("b", "new", 30, 0), "a", "b"))

CASES = {
    "equal": people("18-59", "new", 200, 120) + people("60+", "new", 200, 110),
    "few people": people("18-59", "new", 40, 20) + people("60+", "new", 40, 15),
    "one group": people("18-59", "new", 400, 200) + people("60+", "new", 12, 1),
    # The older ones have mostly come recently, and the model trusts the regular ones
    "a different experience": people("18-59", "regular", 300, 270) + people("18-59", "new", 100, 40) + people("60+", "regular", 60, 53) + people("60+", "new", 240, 94),
    "a different treatment": people("18-59", "regular", 300, 270) + people("18-59", "new", 100, 40) + people("60+", "regular", 60, 36) + people("60+", "new", 240, 92),
    # In total everything's fine, and inside it isn't: conclusion doesn't see it
    "hidden": people("18-59", "regular", 100, 90) + people("18-59", "new", 300, 120) + people("60+", "regular", 300, 210) + people("60+", "new", 100, 20),
}
for name, rows in CASES.items():
    print(f"{name}: {impact(rows)}, within {within(rows)} -> {conclusion(rows)}")
`;

export const privacyModule: ModuleDef = {
  slug: "responsible-ai",
  title: L("Data, fairness and the law", "Дані, справедливість і закон"),
  slides: [
    lecture("personal-data", L("Personal data", "Персональні дані")),
    pyPractice({
      slug: "pseudonyms",
      title: L("Practice: A vault of pseudonyms", "Практика: Сховище псевдонімів"),
      starter: py`${VAULT_HEAD}
class Vault:
    def __init__(self, names):
        self.names = names
        self.forget()

    def forget(self):
        self.values = {}          # a mark -> the value as it was first written
        # TODO: what else is needed to find the same value?

    def hide(self, text):
        # TODO
        return text

    def reveal(self, text):
        # TODO
        return text

    def unknown(self, text):
        # TODO
        return []

    def leftovers(self, text):
        # TODO
        return []

    def ask(self, text, model):
        # TODO
        return model(text), []

# ---- Checks: don't change the code below ----${VAULT_CHECKS}`,
      solution: py`${VAULT_HEAD}
def same(kind, value):
    """What two spellings of one value have in common."""
    return re.sub(r"\D", "", value)[-9:] if kind == "PHONE" else value.casefold()

class Vault:
    def __init__(self, names):
        self.names = names
        self.forget()

    def forget(self):
        self.values = {}          # a mark -> the value as it was first written
        self.marks = {}           # (kind, what's in common) -> a mark

    def mark(self, kind, value):
        key = kind, same(kind, value)
        if key not in self.marks:
            number = 1 + sum(known == kind for known, _ in self.marks)
            self.marks[key] = f"<{kind}_{number}>"
            self.values[self.marks[key]] = value
        return self.marks[key]

    def hide(self, text):
        text = TOKEN.sub(r"(\1 \2)", text)
        text = EMAIL.sub(lambda match: self.mark("EMAIL", match[0]), text)
        text = PHONE.sub(lambda match: self.mark("PHONE", match[0]), text)
        if self.names:
            longest = sorted(self.names, key=len, reverse=True)
            pattern = r"\b(?:" + "|".join(map(re.escape, longest)) + r")\b"
            text = re.sub(pattern, lambda match: self.mark("NAME", match[0]), text, flags=re.IGNORECASE)
        return text

    def reveal(self, text):
        return TOKEN.sub(lambda match: self.values.get(match[0], match[0]), text)

    def unknown(self, text):
        return sorted({match[0] for match in TOKEN.finditer(text)} - self.values.keys())

    def leftovers(self, text):
        digits, lower = re.sub(r"\D", "", text), text.casefold()
        return sorted(mark for (kind, value), mark in self.marks.items() if value in (digits if kind == "PHONE" else lower))

    def ask(self, text, model):
        answer = model(self.hide(text))
        return self.reveal(answer), self.unknown(answer)

# ---- Checks: don't change the code below ----${VAULT_CHECKS}`,
      expectedOutput: "I'm <NAME_1>, my friend is <NAME_2>. Call <PHONE_1> or <PHONE_2>, not 1042.\n<NAME_1> here again: <PHONE_1>, <NAME_2> too, and <NAME_3>. Tarasenko is someone else.\nOlha Koval, Taras: 067 123 45 67; +38 (050) 765-43-21 <PHONE_9>\n--- a conversation\n('Good afternoon, Olha Koval!', [])\n(\"Dear Olha Koval, we've written to Olha.K@example.com. A copy is with <NAME_7>.\", ['<NAME_7>'])\n(\"We'll call <PHONE_1>.\", ['<PHONE_1>'])\nthe model saw:\n  Hello, I'm <NAME_1>\n  Please write to <EMAIL_1> (or to <EMAIL_1>)\n  And what's the number (PHONE 1)?\n--- a log\n[] <- order 1042 is late\n['<NAME_1>'] <- olha koval called\n['<EMAIL_1>', '<PHONE_1>'] <- a call to +38 067 1234567, a letter to olha.k@example.com\n[] <- <NAME_1> called\nforgotten: <NAME_1> [] <NAME_1>\n",
    }),
    lecture("fairness-and-law", L("Fairness and the law", "Справедливість і закон")),
    pyPractice({
      slug: "fairness-audit",
      title: L("Practice: An audit of fairness", "Практика: Аудит справедливості"),
      starter: py`${FAIR_HEAD}
def rates(rows):
    """{group: (n, approved, tpr, fpr)}"""
    # TODO
    return {}

def impact(rows, minimum=30):
    # TODO
    return None

def small(rows, minimum=30):
    # TODO
    return []

def difference(rows, a, b):
    # TODO
    return 0.0

def within(rows):
    # TODO
    return {}

def conclusion(rows):
    # TODO
    return "no signs"

# ---- Checks: don't change the code below ----${FAIR_CHECKS}`,
      solution: py`${FAIR_HEAD}
def groups(rows):
    result = {}
    for row in sorted(rows, key=lambda row: row.group):
        result.setdefault(row.group, []).append(row)
    return result

def share(rows):
    return sum(row.approved for row in rows) / len(rows) if rows else None

def rates(rows):
    """{group: (n, approved, tpr, fpr)}"""
    result = {}
    for group, own in groups(rows).items():
        shares = share(own), share([row for row in own if row.good]), share([row for row in own if not row.good])
        result[group] = len(own), *(None if value is None else round(value, 2) for value in shares)
    return result

def big(rows, minimum):
    return {group: share(own) for group, own in groups(rows).items() if len(own) >= minimum}

def impact(rows, minimum=30):
    shares = big(rows, minimum).values()
    if len(shares) < 2:
        return None
    return round(min(shares) / max(shares), 2) if max(shares) else 1.0

def small(rows, minimum=30):
    return [group for group, own in groups(rows).items() if len(own) < minimum]

def difference(rows, a, b):
    first, second = groups(rows)[a], groups(rows)[b]
    p = share(first + second)
    if p in (0, 1):
        return 0.0
    return round((share(first) - share(second)) / sqrt(p * (1 - p) * (1 / len(first) + 1 / len(second))), 1)

def within(rows):
    return {name: impact([row for row in rows if row.experience == name]) for name in sorted({row.experience for row in rows})}

def conclusion(rows):
    ratio = impact(rows)
    if ratio is None:
        return "not enough data"
    if ratio >= 0.8:
        return "no signs"
    shares = big(rows, 30)
    lowest, highest = min(shares, key=shares.get), max(shares, key=shares.get)
    if abs(difference(rows, lowest, highest)) < 2:
        return "may be chance"
    unequal = [name for name, inside in within(rows).items() if inside is not None and inside < 0.8]
    return f"unequal: {', '.join(unequal)}" if unequal else "explained by experience"

# ---- Checks: don't change the code below ----${FAIR_CHECKS}`,
      expectedOutput: "rates: {'old': (50, 0.8, 1.0, 0.5), 'teen': (5, 0.0, 0.0, None), 'young': (40, 0.5, 0.67, 0.0)}\nimpact: 0.62 0.0 None | small: ['teen']\nnobody approved: 1.0\ndifference: -3.0 3.0 0.0\nequal: 0.92, within {'new': 0.92} -> no signs\nfew people: 0.75, within {'new': 0.75} -> may be chance\none group: None, within {'new': None} -> not enough data\na different experience: 0.63, within {'new': 0.98, 'regular': 0.98} -> explained by experience\na different treatment: 0.55, within {'new': 0.96, 'regular': 0.67} -> unequal: regular\nhidden: 0.91, within {'new': 0.5, 'regular': 0.78} -> no signs\n",
    }),
    quiz("privacy-quiz", L("Quiz: Data, fairness and the law", "Квіз: Дані, справедливість і закон"), [
      q(
        "prv-hash",
        L("In the log, telephone numbers have been replaced with ordinary SHA-256 hashes. Is that enough?", "У журналі номери телефонів замінили звичайними хешами SHA-256. Чи цього досить?"),
        [
          L("Yes: a hash can't be turned back into a number", "Так: хеш неможливо перетворити назад на номер"),
          L("No: all the numbers can be gone through and compared", "Ні: можна перебрати всі номери й порівняти"),
          L("Yes, if only the first 12 characters are kept", "Так, якщо зберігати лише перші 12 символів"),
          L("No: SHA-256 works too slowly for a large log", "Ні: SHA-256 працює надто повільно для великого журналу"),
        ],
        "b",
        L("There are few possible numbers. A secret key or a random identifier is needed.", "Можливих номерів мало. Потрібен секретний ключ або випадковий ідентифікатор."),
      ),
      q(
        "prv-token",
        L("Why should a mark like `<PHONE_1>` that a user has written be made harmless?", "Навіщо знешкоджувати позначку на зразок `<PHONE_1>`, яку написав користувач?"),
        [
          L("The model doesn't know how to read angle brackets", "Модель не вміє читати кутових дужок"),
          L("Such a mark takes up too many tokens in a request, and that's expensive", "Така позначка забирає в запиті забагато токенів, а це дорого"),
          L("The user could have made a mistake in the number", "Користувач міг помилитися в номері"),
          L("Otherwise the program may put real data in its place", "Інакше програма може підставити замість неї справжні дані"),
        ],
        "d",
        L("The answer goes through a replacement of marks with values, and it doesn't distinguish who wrote the mark.", "У відповіді позначки замінюються значеннями, і програма не розрізняє, хто написав позначку."),
      ),
      q(
        "prv-proxy",
        L("Age isn't among the features of the model. Can it treat people differently depending on their age?", "Віку немає серед ознак моделі. Чи може вона ставитися до людей по-різному залежно від віку?"),
        [
          L("Yes: other features may be connected with age", "Так: з віком можуть бути пов'язані інші ознаки"),
          L("No: a model can't know what it wasn't given in training", "Ні: модель не може знати того, чого їй не дали"),
          L("Yes, but only if it's a large language model", "Так, але лише якщо це велика мовна модель"),
          L("No, if the accuracy on the test is above 90%", "Ні, якщо точність на тесті вища за 90%"),
        ],
        "a",
        L("The district, the phone and the time of orders replace it. So age is needed for the audit, even if the model doesn't see it.", "Його замінюють район, телефон і час замовлень. Тому вік потрібен для аудиту, навіть якщо модель його не бачить."),
      ),
      q(
        "prv-four",
        L("60% are approved in one group and 40% in another. What does the four-fifths rule say?", "В одній групі схвалюють 60%, в іншій 40%. Що каже правило чотирьох п'ятих?"),
        [
          L("Everything's fine, since the difference is only 20 points", "Усе гаразд, бо різниця лише 20 пунктів"),
          L("The model is breaking the law and must be turned off", "Модель порушує закон, і її треба вимкнути"),
          L("The ratio is 0.67, so there's a reason to look into it", "Відношення 0,67, тож є привід розібратися"),
          L("The rule can't be applied to fewer than five groups", "Правило не застосовне, якщо груп менш як п'ять"),
        ],
        "c",
        L("It's a rough test. Next come the size of the groups, chance, and the reasons for the difference.", "Це грубий тест. Далі йдуть розмір груп, випадковість і причини різниці."),
      ),
      q(
        "prv-act",
        L("Our assistant answers clients in the support chat in the EU. What will most likely be required of it by the AI Act?", "Наш асистент відповідає клієнтам у чаті підтримки в ЄС. Чого від нього найімовірніше вимагатиме AI Act?"),
        [
          L("A licence for the use of a language model", "Ліцензії на використання мовної моделі"),
          L("To tell people that they're talking to a machine", "Повідомляти людям, що вони говорять із машиною"),
          L("The publication of the full text of the system prompt", "Публікації повного тексту системного промпту"),
          L("Certification as a system of high risk", "Сертифікації як системи високого ризику"),
        ],
        "b",
        L("This is the group of transparency requirements. If the assistant begins to assess solvency, the level of risk has to be reviewed.", "Це група вимог до прозорості. Якщо асистент почне оцінювати платоспроможність, рівень ризику треба переглянути."),
      ),
      q(
        "prv-forget",
        L("A client asks for their data to be deleted. Where must it be looked for besides the main database? Choose all that apply.", "Клієнт просить видалити свої дані. Де їх шукати, крім основної бази? Виберіть усі правильні варіанти."),
        [
          L("In the price list of the model's provider", "У прайсі провайдера моделі"),
          L("In the traces and logs with the texts of conversations", "У трейсах і журналах із текстами розмов"),
          L("In the vector store and the memory of the assistant", "У векторному сховищі й пам'яті асистента"),
          L("In the code of the libraries that the project uses", "У коді бібліотек, якими користується проєкт"),
        ],
        ["b", "c"],
        L("And also in the sets of cases and backup copies. To find it, each record needs the client's identifier.", "А ще в наборах випадків і резервних копіях. Щоб знайти, кожному запису потрібен ідентифікатор клієнта."),
      ),
    ]),
  ],
};
