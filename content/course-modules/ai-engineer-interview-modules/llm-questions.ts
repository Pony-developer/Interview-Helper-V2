import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const STREAM_CHECKS = py`
def watch(make, pieces, *args):
    """What was shown and after which piece, and how many pieces were taken."""
    taken = []
    def stream():
        for piece in pieces:
            taken.append(piece)
            yield piece
    shown = [(len(taken), text) for text in make(stream(), *args)]
    return shown, f"taken {len(taken)} of {len(pieces)}"

print("simple:", *watch(until_stop, ["Hello", ", world", "END", "more"], ["END"]))
print("split:", *watch(until_stop, ["Yes. E", "N", "D no", "!"], ["END"]))
print("false alarm:", *watch(until_stop, ["Yes. E", "N", "ough"], ["END"]))
print("at the end:", *watch(until_stop, ["Go to the E", "N"], ["END"]))
print("the earlier one:", *watch(until_stop, ["a\n\nUser: b END c"], ["END", "\n\nUser:"]))
print("repetitions:", *watch(until_stop, ["#", "#", "#", "# x"], ["###"]), *watch(until_stop, ["aab", "aac"], ["aabaac"]))
print("nothing to show:", *watch(until_stop, ["", "END"], ["END"]), "| no stops:", *watch(until_stop, ["a", "", "b"], []))

THOUGHTS = ["<think>Let me", " see</think>He", "llo <", "b>you</b> <th", "ink>hmm</thi", "nk>!"]
print("hidden:", *watch(hide, THOUGHTS, "<think>", "</think>"))
print("one letter at a time:", "".join(hide(iter("".join(THOUGHTS)), "<think>", "</think>")))
print("several in one piece:", *watch(hide, ["a[b]c[d]e[f"], "[", "]"))
print("not finished:", *watch(hide, ["ok <think>secret</thin"], "<think>", "</think>"))
`;

const DROP_HEAD = py`from collections import defaultdict
`;

const DROP_CHECKS = py`
def rows(*groups):
    """(topic, language, version, how many, how many of them are good)"""
    return [
        {"topic": topic, "language": language, "version": version, "good": number < good}
        for topic, language, version, count, good in groups for number in range(count)
    ]

FIELDS = ["topic", "language", "version"]
before = rows(("delivery", "uk", 1, 600, 540), ("delivery", "en", 1, 200, 180), ("refund", "uk", 1, 150, 105), ("refund", "en", 1, 50, 35))
print("rates:", rates(before, "topic"))
WEEKS = {
    "the same": rows(("delivery", "uk", 1, 610, 545), ("delivery", "en", 1, 190, 172), ("refund", "uk", 1, 150, 103), ("refund", "en", 1, 50, 35)),
    "a sale": rows(("delivery", "uk", 1, 300, 270), ("delivery", "en", 1, 100, 90), ("refund", "uk", 1, 450, 315), ("refund", "en", 1, 150, 105)),
    "a new version": rows(("delivery", "uk", 1, 300, 270), ("delivery", "uk", 2, 300, 210), ("delivery", "en", 1, 200, 180), ("refund", "uk", 1, 75, 52), ("refund", "uk", 2, 75, 35), ("refund", "en", 1, 50, 35)),
    "a new topic": rows(("delivery", "uk", 1, 600, 540), ("delivery", "en", 1, 200, 180), ("refund", "uk", 1, 150, 105), ("refund", "en", 1, 50, 35), ("warranty", "uk", 1, 400, 160)),
    "a spoiled translation": rows(("delivery", "uk", 1, 600, 542), ("delivery", "en", 1, 200, 90), ("refund", "uk", 1, 150, 104), ("refund", "en", 1, 50, 15)),
}
for name, after in WEEKS.items():
    print(f"\n{name}: {conclusion(before, after, FIELDS)}")
    for field in FIELDS:
        print(f"   {field}: {explain(before, after, field)}")
    print("   suspect:", suspect(before, after, FIELDS))
even = [(topic, language, 1, 100) for topic in ("delivery", "refund") for language in ("uk", "en")]
print("\neverywhere:", conclusion(rows(*[(*group, 90) for group in even]), rows(*[(*group, 80) for group in even]), FIELDS[:2]))
print("adds up:", all(
    abs(parts["mix"] + parts["answers"] - parts["total"]) <= 0.0015
    for after in WEEKS.values() for parts in (explain(before, after, field) for field in FIELDS)
) and explain(before, WEEKS["a sale"], "topic")["total"] != 0)
`;

export const llmQuestionsModule: ModuleDef = {
  slug: "llm-questions",
  title: L("Language model questions", "Питання про мовні моделі"),
  slides: [
    lecture("llm-answers", L("What's asked about language models", "Що питають про мовні моделі")),
    pyPractice({
      slug: "stop-in-the-stream",
      title: L("Practice: A stop in the stream", "Практика: Зупинка в потоці"),
      starter: py`def until_stop(pieces, stops):
    # TODO: this version doesn't notice a stop string split between pieces
    for piece in pieces:
        yield piece

def hide(pieces, start, end):
    # TODO
    for piece in pieces:
        yield piece

# ---- Checks: don't change the code below ----${STREAM_CHECKS}`,
      solution: py`def held(text, marks):
    """The length of the longest end of the text that may turn out to be the beginning of a mark."""
    longest = max(map(len, marks), default=1) - 1
    for size in range(min(longest, len(text)), 0, -1):
        if any(len(mark) > size and mark.startswith(text[-size:]) for mark in marks):
            return size
    return 0

def until_stop(pieces, stops):
    buffer = ""
    for piece in pieces:
        buffer += piece
        found = [place for place in (buffer.find(stop) for stop in stops) if place >= 0]
        if found:
            if min(found):
                yield buffer[:min(found)]
            return
        ready = len(buffer) - held(buffer, stops)
        if ready:
            yield buffer[:ready]
            buffer = buffer[ready:]
    if buffer:
        yield buffer

def hide(pieces, start, end):
    buffer, hidden = "", False
    for piece in pieces:
        buffer += piece
        visible = ""
        while True:
            mark = end if hidden else start          # which mark we're waiting for now
            before, found, after = buffer.partition(mark)
            if found:
                visible += "" if hidden else before
                buffer, hidden = after, not hidden
                continue
            ready = len(buffer) - held(buffer, [mark])
            visible += "" if hidden else buffer[:ready]
            buffer = buffer[ready:]
            break
        if visible:
            yield visible
    if buffer and not hidden:
        yield buffer

# ---- Checks: don't change the code below ----${STREAM_CHECKS}`,
      expectedOutput: "simple: [(1, 'Hello'), (2, ', world')] taken 3 of 4\nsplit: [(1, 'Yes. ')] taken 3 of 4\nfalse alarm: [(1, 'Yes. '), (3, 'ENough')] taken 3 of 3\nat the end: [(1, 'Go to the '), (2, 'EN')] taken 2 of 2\nthe earlier one: [(1, 'a')] taken 1 of 1\nrepetitions: [] taken 3 of 4 [] taken 2 of 2\nnothing to show: [] taken 2 of 2 | no stops: [(1, 'a'), (3, 'b')] taken 3 of 3\nhidden: [(2, 'He'), (3, 'llo '), (4, '<b>you</b> '), (6, '!')] taken 6 of 6\none letter at a time: Hello <b>you</b> !\nseveral in one piece: [(1, 'ace')] taken 1 of 1\nnot finished: [(1, 'ok ')] taken 1 of 1\n",
    }),
    lecture("what-will-you-do", L("“What will you do if…”", "«Що ви робитимете, якщо…»")),
    pyPractice({
      slug: "why-did-it-drop",
      title: L("Practice: Why did the quality drop?", "Практика: Чому впала якість?"),
      starter: py`${DROP_HEAD}
def rates(rows, field):
    # TODO
    return {}

def explain(before, after, field):
    # TODO
    return {"total": 0.0, "mix": 0.0, "answers": 0.0}

def suspect(before, after, fields):
    # TODO
    return None

def conclusion(before, after, fields):
    # TODO
    return "no change"

# ---- Checks: don't change the code below ----${DROP_CHECKS}`,
      solution: py`${DROP_HEAD}
def quality(rows):
    return sum(row["good"] for row in rows) / len(rows)

def rates(rows, field):
    groups = defaultdict(list)
    for row in rows:
        groups[row[field]].append(row)
    return {value: (len(groups[value]) / len(rows), quality(groups[value])) for value in sorted(groups)}

def parts(before, after, field):
    """For each value: what the change of its share gave and what the change of its answers gave."""
    old, new = rates(before, field), rates(after, field)
    result = {}
    for value in sorted(old | new):
        old_share, old_quality = old.get(value, (0, quality(before)))
        new_share, new_quality = new.get(value, (0, old_quality))
        result[value] = (new_share - old_share) * old_quality, new_share * (new_quality - old_quality)
    return result

def explain(before, after, field):
    found = parts(before, after, field).values()
    return {
        "total": round(quality(after) - quality(before), 3),
        "mix": round(sum(mix for mix, _ in found), 3),
        "answers": round(sum(answers for _, answers in found), 3),
    }

def suspect(before, after, fields):
    fall = quality(after) - quality(before)
    if fall > -0.02:
        return None
    found = []
    for field in fields:
        old, new = rates(before, field), rates(after, field)
        for value, (_, answers) in parts(before, after, field).items():
            if answers <= 0.7 * fall:
                found.append((field, value, round(new[value][1] - old.get(value, (0, quality(before)))[1], 3)))
    # min returns the first of the equal ones, and they're already in the needed order
    return min(found, key=lambda item: item[2], default=None)

def conclusion(before, after, fields):
    fall = quality(after) - quality(before)
    if fall > -0.02:
        return "no change"
    for field in fields:
        if sum(mix for mix, _ in parts(before, after, field).values()) <= 0.7 * fall:
            return f"other questions: {field}"
    guilty = suspect(before, after, fields)
    return f"worse answers: {guilty[0]}={guilty[1]}" if guilty else "worse answers: everywhere"

# ---- Checks: don't change the code below ----${DROP_CHECKS}`,
      expectedOutput: "rates: {'delivery': (0.8, 0.9), 'refund': (0.2, 0.7)}\n\nthe same: no change\n   topic: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}\n   language: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}\n   version: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}\n   suspect: None\n\na sale: other questions: topic\n   topic: {'total': -0.08, 'mix': -0.08, 'answers': 0.0}\n   language: {'total': -0.08, 'mix': 0.0, 'answers': -0.08}\n   version: {'total': -0.08, 'mix': 0.0, 'answers': -0.08}\n   suspect: ('language', 'uk', -0.08)\n\na new version: worse answers: version=2\n   topic: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}\n   language: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}\n   version: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}\n   suspect: ('version', 2, -0.207)\n\na new topic: worse answers: topic=warranty\n   topic: {'total': -0.131, 'mix': -0.0, 'answers': -0.131}\n   language: {'total': -0.131, 'mix': -0.0, 'answers': -0.131}\n   version: {'total': -0.131, 'mix': 0.0, 'answers': -0.131}\n   suspect: ('topic', 'warranty', -0.46)\n\na spoiled translation: worse answers: language=en\n   topic: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}\n   language: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}\n   version: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}\n   suspect: ('language', 'en', -0.44)\n\neverywhere: worse answers: everywhere\nadds up: True\n",
    }),
    quiz("llm-questions-quiz", L("Quiz: Language model questions", "Квіз: Питання про мовні моделі"), [
      q(
        "llq-choice",
        L("An assistant answers with last year's prices, though in the right tone. What will help?", "Асистент відповідає торішніми цінами, хоча в правильному тоні. Що допоможе?"),
        [
          L("Fine-tuning on a thousand conversations of last year", "Донавчання на тисячі торішніх розмов"),
          L("Giving the current price list with the question", "Давати разом із питанням чинний прайс"),
          L("Raising the temperature, so that it'd vary more", "Підвищити температуру, щоб було більше різноманіття"),
          L("Asking in the prompt not to make mistakes in prices", "Попросити в промпті не помилятися в цінах"),
        ],
        "b",
        L("Knowledge is lacking here, and not behaviour, so the data has to be supplied at the moment of the question.", "Тут бракує знань, а не поведінки, тож дані треба давати в момент питання."),
      ),
      q(
        "llq-first",
        L("“The users say that the assistant has got worse.” What should be the first step?", "«Користувачі кажуть, що асистент погіршав». Який перший крок?"),
        [
          L("Rewrite the prompt more strictly and release it today", "Переписати промпт суворіше й випустити сьогодні"),
          L("Take a more expensive model for all the requests", "Узяти дорожчу модель для всіх запитів"),
          L("Reply that the model's answers are always a bit random", "Відповісти, що відповіді моделі завжди трохи випадкові"),
          L("Clarify what exactly is bad, for whom and since when", "Уточнити, що саме погано, для кого й відколи"),
        ],
        "d",
        L("Without this you don't know what to correct or how to tell that it has been corrected.", "Без цього не відомо, що виправляти й як дізнатися, що виправлено."),
      ),
      q(
        "llq-judge",
        L("The answers are rated by another model. What must be done so that the ratings can be trusted?", "Відповіді оцінює інша модель. Що треба зробити, щоб оцінкам можна було довіряти?"),
        [
          L("Compare its ratings with people's on a part of the cases", "Порівняти її оцінки з людськими на частині випадків"),
          L("Ask it to rate its own confidence in each rating from one to ten", "Просити її оцінити власну впевненість від одного до десяти"),
          L("Use only the same model that writes the answers", "Брати лише ту саму модель, яка пише відповіді"),
          L("Take the average of all the ratings for the whole year", "Брати середнє всіх оцінок за цілий рік"),
        ],
        "a",
        L("A judge is an instrument, and an instrument is checked first. Its own confidence proves nothing.", "Суддя — це прилад, а прилад спершу перевіряють. Його власна впевненість нічого не доводить."),
      ),
      q(
        "llq-json",
        L("The model returns JSON strictly by the schema. Is Pydantic with your own checks still needed?", "Модель повертає JSON строго за схемою. Чи ще потрібен Pydantic із власними перевірками?"),
        [
          L("No, the schema already excludes any wrong values", "Ні, схема вже виключає будь-які хибні значення"),
          L("No, it only slows down the processing of answers for the users", "Ні, він лише сповільнює обробку відповідей для користувачів"),
          L("Yes: the form is right, but the date may be in the past", "Так: форма правильна, але дата може бути в минулому"),
          L("Yes, since without it JSON can't be read in Python", "Так, бо без нього JSON у Python не прочитати"),
        ],
        "c",
        L("A schema guarantees fields and types. The sense of the values has to be checked by your code.", "Схема гарантує поля й типи. Зміст значень має перевіряти ваш код."),
      ),
      q(
        "llq-stream",
        L("Why is part of the text sometimes held back when a stop string is searched for in a stream?", "Навіщо під час пошуку стоп-рядка в потоці іноді притримують частину тексту?"),
        [
          L("The model has to have time to correct its mistakes", "Моделі потрібен час, щоб виправити свої помилки"),
          L("Its end may be the beginning of the stop string", "Його кінець може бути початком стоп-рядка"),
          L("Short pieces aren't allowed to be sent over the network", "Короткі шматки не можна надсилати мережею"),
          L("The user reads more slowly than the text arrives", "Користувач читає повільніше, ніж надходить текст"),
        ],
        "b",
        L("What's already been shown can't be taken back. So we wait until it's clear.", "Уже показане назад не забрати. Тому чекаємо, доки стане зрозуміло."),
      ),
      q(
        "llq-bill",
        L("The number of requests is the same, but the bill has doubled. What's worth checking? Choose all that apply.", "Кількість запитів та сама, а рахунок подвоївся. Що варто перевірити? Виберіть усі правильні варіанти."),
        [
          L("Whether the cache of the prompt still works", "Чи досі працює кеш промпту"),
          L("Whether the users have changed their passwords", "Чи змінили користувачі свої паролі"),
          L("How many tokens and model calls there are per request", "Скільки токенів і викликів моделі припадає на запит"),
          L("Whether the answers have become more polite in tone", "Чи стали відповіді ввічливішими за тоном"),
        ],
        ["a", "c"],
        L("Break the bill down: requests × calls × tokens × the price. The number of requests is out of the question.", "Розкладіть рахунок: запити × виклики × токени × ціна. Кількість запитів відпадає."),
      ),
    ]),
  ],
};
