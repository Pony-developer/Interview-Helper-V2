import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PROJECT_HEAD = py`import re
from collections import defaultdict, namedtuple
from hashlib import sha256
from hmac import new as hmac
from math import ceil

SORRY = "The assistant isn't available. Call us or write."
HANDOVER = "I'm passing this on to an operator."
STAGES = [5, 25, 50, 100]
Settings = namedtuple("Settings", "ttl daily failures pause need", defaults=(3600, 10, 3, 60, 100))
Reply = namedtuple("Reply", "id text source version price")

def bucket(user):
    return int(sha256(f"release-1:{user}".encode()).hexdigest(), 16) % 100

def alias(user):
    return hmac(b"a key only for the log", user.encode(), "sha256").hexdigest()[:8]

def mask(text):
    return re.sub(r"\+?\(?\d[\d ()-]{8,}\d", "[phone]", text)

def public(question):
    """Questions whose answer is the same for everybody."""
    return any(word in question.lower() for word in ("payment", "opening hours"))

def safe(text):
    return "refund approved" not in text.lower()
`;

const PROJECT_CHECKS = py`
class Clock:
    now = 0.0
    def __call__(self):
        return self.now

class Model:
    """A prepared model: fails on the calls from the list, answers to each question in some seconds."""
    def __init__(self, name, clock, price=1.0, seconds=2.0, fails=(), text="40 minutes"):
        self.name, self.clock, self.price, self.seconds, self.fails, self.text, self.seen = name, clock, price, seconds, fails, text, []
    def __call__(self, question):
        self.seen.append(question)
        self.clock.now += self.seconds
        if len(self.seen) in self.fails:
            raise TimeoutError
        answer = "Refund approved!" if "money" in question else self.text
        return f"{self.name}: {answer}", self.price

def attempt(service, user, question):
    try:
        return service.ask(user, question).source
    except Exception as error:
        return type(error).__name__

def build(settings=Settings(), share=0, **more):
    clock = Clock()
    models = {name: Model(name, clock, **more.get(name, {})) for name in ("old", "new", "spare")}
    service = Service(models, clock, settings)
    service.share = share
    return service, clock, models

print("--- one request after another")
service, clock, models = build()
print(service.ask("olha", "Where's my order? My number is 067 123 45 67"))
print(service.ask("taras", "Which PAYMENT cards do you take?"))
print(service.ask("ivan", "which payment cards do you take?"), "| calls:", len(models["old"].seen))
clock.now += 3601
print("the cache is old:", service.ask("ivan", "Which payment cards do you take?").source)
print(service.ask("olha", "Give me the money back"))
service.on = False
print(service.ask("olha", "Hello?"))
print("the model saw:", models["old"].seen[:1], "| a line of the log:", service.log[:1])
print("no texts and names:", not any(word in str(service.log) for word in ("olha", "order", "payment")))

print("--- the budget")
service, clock, models = build(Settings(daily=3))
print([service.ask("olha", "Hello").source for _ in range(5)], service.ask("taras", "Hello").source)
clock.now += 86400
print("the next day:", service.ask("olha", "Hello").source)

print("--- failures")
service, clock, models = build(Settings(daily=100), old=dict(fails=range(2, 7)), spare=dict(fails=[3], seconds=1.0, price=2.0))
sources = []
for pause in (0, 0, 0, 0, 0, 0, 60, 0, 61, 61, 61, 0):
    clock.now += pause
    sources.append(attempt(service, "olha", "Hello"))
print(sources, "| calls:", len(models["old"].seen), len(models["spare"].seen))
print(service.report())

def release(title, **more):
    service, clock, models = build(Settings(need=60, daily=1000), share=5, **more)
    decisions = []
    for turn in range(12):
        for number in range(400):
            reply = service.ask(f"user-{(turn * 400 + number) % 1500}", "Where's my order?")
            service.feedback(reply.id, number % 10 != 0 and not (reply.version == "new" and "maybe" in reply.text and number % 3 == 0))
        decisions.append(service.decide())
    print(f"--- {title}")
    print(decisions, "| the share:", service.share)
    print(service.report())

release("a good version", new=dict(price=1.2, seconds=1.5))
release("a dear version", new=dict(price=2.0))
release("a version that's often wrong", new=dict(text="maybe today"))
release("a version that falls", new=dict(fails=range(1, 100_000)), spare=dict(price=1.4, seconds=0.5))
`;

export const finalModule: ModuleDef = {
  slug: "production-final",
  title: L("Putting it all together", "Складаємо все разом"),
  slides: [
    lecture("incidents-and-teams", L("Incidents, roles and maturity", "Інциденти, ролі та зрілість")),
    lecture("production-questions", L("A list before launch and interview questions", "Перелік перед запуском і питання співбесід")),
    pyPractice({
      slug: "production-assistant",
      title: L("Project: An assistant in production", "Проєкт: Асистент у продакшні"),
      starter: py`${PROJECT_HEAD}
class Service:
    def __init__(self, models, clock, settings):
        self.models, self.clock, self.settings = models, clock, settings
        self.on, self.share, self.log = True, 0, []
        # TODO: a cache, clients' spending, breakers, the beginning of the stage

    def ask(self, user, question):
        # TODO: this is only the last-but-one step, without any protection
        text, price = self.models["old"](question)
        return Reply(1, text, "model", "old", price)

    def feedback(self, id, good):
        # TODO
        pass

    def report(self):
        # TODO
        return {}

    def decide(self):
        # TODO
        return "wait"

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      solution: py`${PROJECT_HEAD}
class Service:
    def __init__(self, models, clock, settings):
        self.models, self.clock, self.settings = models, clock, settings
        self.on, self.share, self.log = True, 0, []
        self.cache = {}                       # (version, question) -> (time, text)
        self.spent = defaultdict(float)       # (user, day) -> money
        self.failures = defaultdict(int)      # a model -> failures in a row
        self.closed = {}                      # a model -> until what time it isn't called
        self.stage = 0                        # the place in the log where the current share began

    def ask(self, user, question):
        begun = self.clock()
        version = None
        if self.on:
            version = "new" if bucket(user) < self.share else "old"
            text, source, price = self.answer(user, mask(question), version)
        else:
            text, source, price = SORRY, "off", 0
        id = len(self.log) + 1
        self.log.append({"id": id, "user": alias(user), "version": version, "source": source, "price": price, "seconds": self.clock() - begun, "good": None})
        return Reply(id, text, source, version, price)

    def answer(self, user, question, version):
        key = version, question.lower()
        if public(question) and key in self.cache:
            saved, text = self.cache[key]
            if self.clock() - saved <= self.settings.ttl:
                return text, "cache", 0
        day = int(self.clock() // 86400)
        if self.spent[user, day] >= self.settings.daily:
            return SORRY, "limit", 0
        for name, source in ((version, "model"), ("spare", "spare")):
            result = self.call(name, question)
            if result:
                break
        else:
            return SORRY, "failed", 0
        text, price = result
        self.spent[user, day] += price
        if not safe(text):
            return HANDOVER, "person", price
        if public(question) and source == "model":
            self.cache[key] = self.clock(), text
        return text, source, price

    def call(self, name, question):
        """(text, price), or None if the model has failed or isn't being called now."""
        if self.clock() < self.closed.get(name, 0):
            return None
        try:
            result = self.models[name](question)
        except Exception:
            self.failures[name] += 1
            if self.failures[name] >= self.settings.failures:
                self.closed[name] = self.clock() + self.settings.pause
            return None
        self.failures[name] = 0
        return result

    def feedback(self, id, good):
        self.log[id - 1]["good"] = good

    def numbers(self, log):
        result = {}
        for version in ("new", "old"):
            lines = [line for line in log if line["version"] == version]
            if lines:
                n = len(lines)
                result[version] = {
                    "requests": n,
                    "bad": sum(line["source"] in ("failed", "person") or line["good"] is False for line in lines) / n,
                    "spare": sum(line["source"] == "spare" for line in lines) / n,
                    "price": sum(line["price"] for line in lines) / n,
                    "p95": sorted(line["seconds"] for line in lines)[ceil(0.95 * n) - 1],
                }
        return result

    def report(self):
        digits = {"requests": None, "bad": 2, "spare": 2, "price": 3, "p95": 1}
        return {version: {name: round(value, digits[name]) for name, value in line.items()} for version, line in self.numbers(self.log).items()}

    def decide(self):
        if self.share in (0, 100):
            return "nothing to decide"
        numbers = self.numbers(self.log[self.stage:])
        if any(version not in numbers or numbers[version]["requests"] < self.settings.need for version in ("new", "old")):
            return "wait"
        new, old = numbers["new"], numbers["old"]
        if new["bad"] - old["bad"] > 0.05 or new["spare"] - old["spare"] > 0.05 or new["price"] > 1.5 * old["price"]:
            self.share, decision = 0, "rollback"
        else:
            self.share = next(stage for stage in STAGES if stage > self.share)
            decision = f"{self.share}%"
        self.stage = len(self.log)
        return decision

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      expectedOutput: "--- one request after another\nReply(id=1, text='old: 40 minutes', source='model', version='old', price=1.0)\nReply(id=2, text='old: 40 minutes', source='model', version='old', price=1.0)\nReply(id=3, text='old: 40 minutes', source='cache', version='old', price=0) | calls: 2\nthe cache is old: model\nReply(id=5, text=\"I'm passing this on to an operator.\", source='person', version='old', price=1.0)\nReply(id=6, text=\"The assistant isn't available. Call us or write.\", source='off', version=None, price=0)\nthe model saw: [\"Where's my order? My number is [phone]\"] | a line of the log: [{'id': 1, 'user': '5ed4b3be', 'version': 'old', 'source': 'model', 'price': 1.0, 'seconds': 2.0, 'good': None}]\nno texts and names: True\n--- the budget\n['model', 'model', 'model', 'limit', 'limit'] model\nthe next day: model\n--- failures\n['model', 'spare', 'spare', 'failed', 'spare', 'spare', 'spare', 'spare', 'spare', 'model', 'model', 'model'] | calls: 9 8\n{'old': {'requests': 12, 'bad': 0.08, 'spare': 0.58, 'price': 1.5, 'p95': 3.0}}\n--- a good version\n['wait', 'wait', 'wait', '25%', '50%', '100%', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 100\n{'new': {'requests': 2747, 'bad': 0.1, 'spare': 0.0, 'price': 1.2, 'p95': 1.5}, 'old': {'requests': 2053, 'bad': 0.11, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}\n--- a dear version\n['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0\n{'new': {'requests': 79, 'bad': 0.06, 'spare': 0.0, 'price': 2.0, 'p95': 2.0}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}\n--- a version that's often wrong\n['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0\n{'new': {'requests': 79, 'bad': 0.28, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}\n--- a version that falls\n['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0\n{'new': {'requests': 79, 'bad': 0.06, 'spare': 1.0, 'price': 1.4, 'p95': 2.5}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}\n",
    }),
    quiz("production-final-quiz", L("Quiz: AI in production", "Квіз: ШІ в продакшні"), [
      q(
        "fin-better",
        L("The new prompt: 91% on its set of cases. The old one: 89% on its own. Which is better?", "Новий промпт: 91% на своєму наборі випадків. Старий: 89% на своєму. Який кращий?"),
        [
          L("The new one, as 91% is more than 89%", "Новий, бо 91% більше за 89%"),
          L("The old one, since it's been tested by time", "Старий, бо він перевірений часом"),
          L("It's unknown: they have to be compared on the same cases", "Невідомо: їх треба порівняти на тих самих випадках"),
          L("They're the same, since a difference under 5 per cent never matters", "Однакові, бо різниця, менша за 5 відсотків, ніколи нічого не означає"),
        ],
        "c",
        L("And in pairs: what was fixed, what broke, and whether there's anything critical among it.", "І парами: що виправлено, що зламано і чи немає серед цього критичного."),
      ),
      q(
        "fin-first",
        L("For ten minutes the assistant has been giving clients wrong prices. What should be done first?", "Асистент уже десять хвилин каже клієнтам хибні ціни. Що зробити передусім?"),
        [
          L("Turn it off or roll it back", "Вимкнути його або відкотити"),
          L("Find the exact cause in the traces", "Знайти в трейсах точну причину"),
          L("Write a postmortem while it's still fresh", "Написати розбір, доки все свіже"),
          L("Establish who changed the prompt last", "З'ясувати, хто останнім змінював промпт"),
        ],
        "a",
        L("First stop the harm. The traces are saved, and the cause can be found calmly afterwards.", "Спершу зупиніть шкоду. Трейси збережено, і причину можна спокійно знайти потім."),
      ),
      q(
        "fin-lineage",
        L("What should be written next to each answer so that it can be explained in a month? Choose all that apply.", "Що записувати біля кожної відповіді, щоб пояснити її за місяць? Виберіть усі правильні варіанти."),
        [
          L("The versions of the prompt and of the model", "Версії промпту й моделі"),
          L("The version of the documents that were found", "Версію документів, які було знайдено"),
          L("The client's full name and home address", "Повне ім'я клієнта й домашню адресу"),
          L("The provider's key with which the request was made", "Ключ провайдера, з яким зроблено запит"),
        ],
        ["a", "b"],
        L("Personal data and keys have no place in a log. An identifier of the request is enough for a connection.", "Персональним даним і ключам у журналі не місце. Для зв'язку досить ідентифікатора запиту."),
      ),
      q(
        "fin-canary",
        L("The canary has worked on 1% of the clients for five minutes without a single error. May it be opened to everyone?", "Канарка п'ять хвилин працює на 1% клієнтів без жодної помилки. Чи можна відкрити всім?"),
        [
          L("Yes, no errors means that the version is ready", "Так, відсутність помилок означає, що версія готова"),
          L("Yes, but only if it's not a Friday evening", "Так, але лише якщо це не вечір п'ятниці"),
          L("No, a canary always has to last exactly a week, whatever the traffic", "Ні, канарка завжди має тривати рівно тиждень, хоч би який був трафік"),
          L("No: there were too few requests to notice rare failures", "Ні: запитів було замало, щоб помітити рідкісні збої"),
        ],
        "d",
        L("The number of requests for each step is agreed on beforehand. Zero out of 50 is compatible with 6% of failures.", "Про кількість запитів для кожної сходинки домовляються заздалегідь. Нуль із 50 сумісний із 6% збоїв."),
      ),
      q(
        "fin-memory",
        L("Clients have begun to send long files, and the server with your own model has begun to push requests out. What's the reason?", "Клієнти почали надсилати довгі файли, і сервер із вашою моделлю почав витісняти запити. У чому причина?"),
        [
          L("The model has forgotten how to read long texts", "Модель розучилася читати довгі тексти"),
          L("The KV cache of long contexts has filled up the memory", "KV-кеш довгих контекстів заповнив пам'ять"),
          L("The weights of the model grow with each request", "Ваги моделі збільшуються з кожним запитом"),
          L("The network card can't cope with so many letters", "Мережева карта не впорується з такою кількістю літер"),
        ],
        "b",
        L("Limit the context, take separate cards for long requests, or quantize the weights.", "Обмежте контекст, виділіть для довгих запитів окремі карти або квантизуйте ваги."),
      ),
      q(
        "fin-tail",
        L("The p50 is 1.2 s, and the p95 is 30 s. Which conclusion is right?", "p50 дорівнює 1,2 с, а p95 — 30 с. Який висновок правильний?"),
        [
          L("On average everyone waits for about 15 seconds", "У середньому всі чекають близько 15 секунд"),
          L("Half of the clients wait for longer than 30 seconds", "Половина клієнтів чекає довше за 30 секунд"),
          L("Most people are fine, and one in twenty waits very long", "Більшості добре, а кожен двадцятий чекає дуже довго"),
          L("The measurement is broken: the numbers are too different", "Вимірювання зламане: ці числа надто різні, щоб бути правдою"),
        ],
        "c",
        L("Look for what these 5% have in common: retries, long documents, one of the providers.", "Шукайте, що спільного в цих 5%: повтори, довгі документи, один із провайдерів."),
      ),
      q(
        "fin-down",
        L("Which actions soften a provider's failure? Choose all that apply.", "Які дії пом'якшують збій провайдера? Виберіть усі правильні варіанти."),
        [
          L("A short timeout and a circuit breaker", "Короткий тайм-аут і запобіжник"),
          L("Endless retries without any pauses", "Нескінченні повтори без жодних пауз"),
          L("A spare model that has been tested on the cases", "Запасна модель, перевірена на випадках"),
          L("Raising the temperature of the main model", "Підвищення температури основної моделі"),
        ],
        ["a", "c"],
        L("Endless retries finish off a service that's trying to get up, and keep clients waiting.", "Нескінченні повтори добивають сервіс, який намагається підвестися, і змушують клієнтів чекати."),
      ),
      q(
        "fin-rights",
        L("What protects other people's orders most reliably from a cunning request?", "Що найнадійніше захищає чужі замовлення від хитрого запиту?"),
        [
          L("The tool physically returns only the orders of this client", "Інструмент фізично повертає замовлення лише цього клієнта"),
          L("The prompt forbids talking about other people's orders", "Промпт забороняє говорити про чужі замовлення"),
          L("A second model reads the answer and evaluates its politeness", "Друга модель читає кожну відповідь і оцінює, чи вона ввічлива"),
          L("The list of forbidden words contains the word “someone else's”", "У списку заборонених слів є слово «чуже»"),
        ],
        "a",
        L("What isn't in the context can't be coaxed out. The rights are checked by code and not by the model.", "Чого немає в контексті, того не виманити. Права перевіряє код, а не модель."),
      ),
      q(
        "fin-money",
        L("What should the price of an assistant be compared with to understand whether it's profitable?", "З чим порівнювати ціну асистента, щоб зрозуміти, чи він вигідний?"),
        [
          L("With the price of a million tokens of a competitor's model", "Із ціною мільйона токенів моделі конкурента"),
          L("With last month's bill, whatever the number of questions", "Із рахунком минулого місяця, хоч би скільки було питань"),
          L("With the cost of the servers of the main site", "З вартістю серверів основного сайту"),
          L("With what the same solved questions cost without it", "Із тим, скільки ті самі розв'язані питання коштують без нього"),
        ],
        "d",
        L("Including those which it passed on to a person, and those which it answered wrongly.", "Разом із тими, які він передав людині, і тими, на які відповів хибно."),
      ),
      q(
        "fin-blame",
        L("Which conclusion of a postmortem is the most useful?", "Який висновок розбору найкорисніший?"),
        [
          L("“Everybody has to be more careful in future”", "«Надалі всім треба бути уважнішими»"),
          L("“A prompt can't be changed without the gate, done by Friday”", "«Промпт не змінити повз ворота, зробити до п'ятниці»"),
          L("“The colleague who made the mistake has been reprimanded”", "«Людині, яка помилилася, оголошено догану»"),
          L("“It was a rare coincidence, and it's unlikely to happen again”", "«Це був рідкісний збіг обставин, і навряд чи він повториться»"),
        ],
        "b",
        L("A good conclusion changes the system so that the same mistake becomes impossible, and has a term.", "Добрий висновок змінює систему так, щоб та сама помилка стала неможливою, і має строк."),
      ),
    ]),
  ],
};
