import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const STREAM_HEAD = py`import json

class StreamError(Exception):
    pass

def events(body):
    """The body of a stream -> its events. The pieces of the network have already been put together."""
    for block in body.strip().split("\n\n"):
        for line in block.split("\n"):
            if line.startswith("data: "):
                yield json.loads(line[6:])
`;

const STREAM_CHECKS = py`
def wire(*items):
    return "\n\n".join(f"event: {item['type']}\ndata: {json.dumps(item)}" for item in items)

def start(index, **block):
    return {"type": "content_block_start", "index": index, "content_block": block}

def delta(index, kind, **fields):
    return {"type": "content_block_delta", "index": index, "delta": {"type": kind, **fields}}

def stop(index):
    return {"type": "content_block_stop", "index": index}

BEGIN = {"type": "message_start", "message": {"id": "msg_1", "role": "assistant", "content": [], "stop_reason": None, "usage": {"input_tokens": 472, "output_tokens": 2}}}
def end(reason, tokens):
    return [{"type": "message_delta", "delta": {"stop_reason": reason}, "usage": {"output_tokens": tokens}}, {"type": "message_stop"}]

def show(body):
    message = Message()
    for event in events(body):
        piece = message.feed(event)
        if piece:
            print(f"[{piece}]", end="")
    print()
    return message

m = show(wire(BEGIN, start(0, type="text", text=""), {"type": "ping"}, delta(0, "text_delta", text="Order 1042 "), delta(0, "text_delta", text="comes on"),
              delta(0, "sparkle_delta", colour="gold"), delta(0, "text_delta", text=" Monday."), stop(0), {"type": "news", "text": "?"}, *end("end_turn", 15)))
print(m.finished, m.stop_reason, m.usage, m.content)

m = show(wire(BEGIN, start(0, type="thinking", thinking=""), delta(0, "thinking_delta", thinking="An order..."), delta(0, "signature_delta", signature="abc"), stop(0),
              start(1, type="text", text=""), delta(1, "text_delta", text="Let me look."), stop(1),
              start(2, type="tool_use", id="a", name="find_order", input={}), delta(2, "input_json_delta", partial_json=""), delta(2, "input_json_delta", partial_json='{"num'),
              delta(2, "input_json_delta", partial_json='ber": 1042}'), stop(2), start(3, type="tool_use", id="b", name="list_orders", input={}), stop(3), *end("tool_use", 89)))
for block in m.content:
    print(block)
print("text:", m.text, "| calls:", [(c["name"], c["input"]) for c in m.calls()])

m = show(wire(BEGIN, start(0, type="tool_use", id="c", name="refund", input={}), delta(0, "input_json_delta", partial_json='{"number": 10'), stop(0), *end("max_tokens", 9)))
print("cut off:", m.content[0]["input"], m.calls())

m = show(wire(BEGIN, start(0, type="text", text=""), delta(0, "text_delta", text="Order 10")))
print("the connection broke:", m.finished, repr(m.text))
try:
    m.calls()
except StreamError as error:
    print("StreamError:", error)
try:
    show(wire(BEGIN, start(0, type="text", text=""), delta(0, "text_delta", text="Or"), {"type": "error", "error": {"type": "overloaded_error", "message": "Overloaded"}}))
except StreamError as error:
    print()
    print("StreamError:", error)
`;

const COMPACT_HEAD = py`import json

OPEN, CLOSE = "<summary>\n", "\n</summary>\n\n"

def size(messages):
    """A rough number of tokens."""
    return len(json.dumps(messages)) // 4
`;

const COMPACT_CHECKS = py`
def user(text):
    return {"role": "user", "content": text}

def assistant(text):
    return {"role": "assistant", "content": text}

def tool_turn(number):
    return [user(f"Where is order {number}?"),
            {"role": "assistant", "content": [{"type": "tool_use", "id": f"t{number}", "name": "find_order", "input": {"number": number}}]},
            {"role": "user", "content": [{"type": "tool_result", "tool_use_id": f"t{number}", "content": "sent"}]},
            assistant(f"Order {number} has been sent.")]

chat = [user("Hi, I'm Olha."), assistant("Hello, Olha!"), *tool_turn(1042), user("And what lamps do you have?"), assistant("Green and white ones."), *tool_turn(7)]
print("turns:", [len(turn) for turn in turns(chat)])
print("a summary apart:", split_summary(OPEN + "Olha, order 1042." + CLOSE + "Thanks!"), split_summary("Thanks!"))

calls = []
def summarize(before, messages):
    """In a real app this is a request to a model."""
    calls.append((before, [m["content"] if isinstance(m["content"], str) else m["content"][0]["type"] for m in messages]))
    return f"{len(messages)} messages after [{before}]"

print("short enough:", compact(chat, 10_000, 2, summarize) == chat, "| nothing to cut:", compact(chat, 10, 4, summarize) == chat, "| requests:", len(calls))
short = compact(chat, 100, 2, summarize)
print([m["role"] for m in short])
print(short[0]["content"])
print("the summary was made from:", calls[0])

again = compact([*short, *tool_turn(8)], 100, 1, summarize)
print(again[0]["content"])
print("and now from:", calls[1])
print("the first chat is untouched:", chat[6]["content"])

def paired(messages):
    blocks = [b for m in messages if isinstance(m["content"], list) for b in m["content"]]
    return sorted(b["id"] for b in blocks if b["type"] == "tool_use") == sorted(b["tool_use_id"] for b in blocks if b["type"] == "tool_result")

history, whole, sent, sent_whole, good = [], [], 0, 0, True
for number in range(100, 160):
    for messages in (history, whole):
        messages += tool_turn(number)
    history = compact(history, 600, 3, lambda before, messages: f"{len(messages)} messages, about orders.")
    good = good and paired(history) and history[0]["role"] == "user"
    sent += size(history)
    sent_whole += size(whole)
print("60 turns, every history is correct:", good, f"| tokens sent: {sent_whole / sent:.0f} times less")
`;

export const conversationsModule: ModuleDef = {
  slug: "streaming-and-conversations",
  title: L("Streaming and conversations", "Стримінг і розмови"),
  slides: [
    lecture("streaming-answers", L("Answers as they're written", "Відповіді в міру написання")),
    pyPractice({
      slug: "assemble-a-stream",
      title: L("Practice: Assembling a stream", "Практика: Зібрати потік"),
      starter: py`${STREAM_HEAD}
class Message:
    """Is put together from events: content, stop_reason, usage, finished."""
    def __init__(self):
        self.content = [{"input": None}]
        self.stop_reason = None
        self.usage = {}
        self.finished = False

    def feed(self, event):
        """Take in one event. Returns the piece of text to show now, or an empty string."""
        # TODO
        return ""

    @property
    def text(self):
        """All the text so far."""
        # TODO
        return ""

    def calls(self):
        """The tool calls that may be run."""
        # TODO
        return []

# ---- Checks: don't change the code below ----${STREAM_CHECKS}`,
      solution: py`${STREAM_HEAD}
class Message:
    """Is put together from events: content, stop_reason, usage, finished."""
    def __init__(self):
        self.content = []
        self.stop_reason = None
        self.usage = {}
        self.finished = False
        self.json = {}

    def feed(self, event):
        """Take in one event. Returns the piece of text to show now, or an empty string."""
        match event["type"]:
            case "error":
                raise StreamError(event["error"]["type"])
            case "message_start":
                self.usage |= event["message"]["usage"]
            case "content_block_start":
                self.content.append(dict(event["content_block"]))
                self.json[event["index"]] = ""
            case "content_block_delta":
                return self._delta(event["index"], event["delta"])
            case "content_block_stop":
                block = self.content[event["index"]]
                if block["type"] == "tool_use":
                    try:
                        block["input"] = json.loads(self.json[event["index"]] or "{}")
                    except ValueError:
                        block["input"] = None
            case "message_delta":
                self.stop_reason = event["delta"].get("stop_reason", self.stop_reason)
                self.usage |= event.get("usage", {})
            case "message_stop":
                self.finished = True
        return ""

    def _delta(self, index, delta):
        block = self.content[index]
        match delta["type"]:
            case "text_delta":
                block["text"] += delta["text"]
                return delta["text"]
            case "thinking_delta":
                block["thinking"] += delta["thinking"]
            case "signature_delta":
                block["signature"] = delta["signature"]
            case "input_json_delta":
                self.json[index] += delta["partial_json"]
        return ""

    @property
    def text(self):
        """All the text so far."""
        return "".join(block["text"] for block in self.content if block["type"] == "text")

    def calls(self):
        """The tool calls that may be run."""
        if not self.finished:
            raise StreamError("the stream broke off")
        return [b for b in self.content if b["type"] == "tool_use"] if self.stop_reason == "tool_use" else []

# ---- Checks: don't change the code below ----${STREAM_CHECKS}`,
      expectedOutput: "[Order 1042 ][comes on][ Monday.]\nTrue end_turn {'input_tokens': 472, 'output_tokens': 15} [{'type': 'text', 'text': 'Order 1042 comes on Monday.'}]\n[Let me look.]\n{'type': 'thinking', 'thinking': 'An order...', 'signature': 'abc'}\n{'type': 'text', 'text': 'Let me look.'}\n{'type': 'tool_use', 'id': 'a', 'name': 'find_order', 'input': {'number': 1042}}\n{'type': 'tool_use', 'id': 'b', 'name': 'list_orders', 'input': {}}\ntext: Let me look. | calls: [('find_order', {'number': 1042}), ('list_orders', {})]\n\ncut off: None []\n[Order 10]\nthe connection broke: False 'Order 10'\nStreamError: the stream broke off\n[Or]\nStreamError: overloaded_error\n",
    }),
    lecture("long-conversations", L("Long conversations", "Довгі розмови")),
    pyPractice({
      slug: "compact-a-chat",
      title: L("Practice: Compacting a chat", "Практика: Стиснути чат"),
      starter: py`${COMPACT_HEAD}
def turns(messages):
    """Divide the messages into turns: a question of the user and everything until the next one."""
    # TODO
    return [messages]

def split_summary(text):
    """(the summary at the start of a text or "", the rest of the text)"""
    # TODO
    return "", text

def compact(messages, limit, keep, summarize):
    """If the chat is larger than limit, replace everything except the last keep turns with a summary."""
    # TODO
    calls.extend([("", []), ("", [])])
    return list(messages)

# ---- Checks: don't change the code below ----${COMPACT_CHECKS}`,
      solution: py`${COMPACT_HEAD}
def turns(messages):
    """Divide the messages into turns: a question of the user and everything until the next one."""
    result = []
    for message in messages:
        content = message["content"]
        results = isinstance(content, list) and any(block["type"] == "tool_result" for block in content)
        if message["role"] == "user" and not results or not result:
            result.append([])
        result[-1].append(message)
    return result

def split_summary(text):
    """(the summary at the start of a text or "", the rest of the text)"""
    if text.startswith(OPEN) and CLOSE in text:
        summary, rest = text[len(OPEN):].split(CLOSE, 1)
        return summary, rest
    return "", text

def compact(messages, limit, keep, summarize):
    """If the chat is larger than limit, replace everything except the last keep turns with a summary."""
    parts = turns(messages)
    if size(messages) <= limit or len(parts) <= keep:
        return list(messages)
    old = [message for turn in parts[:-keep] for message in turn]
    recent = [message for turn in parts[-keep:] for message in turn]
    before, first = split_summary(old[0]["content"])
    summary = summarize(before, [{**old[0], "content": first}, *old[1:]])
    return [{**recent[0], "content": OPEN + summary + CLOSE + recent[0]["content"]}, *recent[1:]]

# ---- Checks: don't change the code below ----${COMPACT_CHECKS}`,
      expectedOutput: "turns: [2, 4, 2, 4]\na summary apart: ('Olha, order 1042.', 'Thanks!') ('', 'Thanks!')\nshort enough: True | nothing to cut: True | requests: 0\n['user', 'assistant', 'user', 'assistant', 'user', 'assistant']\n<summary>\n6 messages after []\n</summary>\n\nAnd what lamps do you have?\nthe summary was made from: ('', [\"Hi, I'm Olha.\", 'Hello, Olha!', 'Where is order 1042?', 'tool_use', 'tool_result', 'Order 1042 has been sent.'])\n<summary>\n6 messages after [6 messages after []]\n</summary>\n\nWhere is order 8?\nand now from: ('6 messages after []', ['And what lamps do you have?', 'Green and white ones.', 'Where is order 7?', 'tool_use', 'tool_result', 'Order 7 has been sent.'])\nthe first chat is untouched: And what lamps do you have?\n60 turns, every history is correct: True | tokens sent: 6 times less\n",
    }),
    quiz("conversations-quiz", L("Quiz: Streaming and conversations", "Квіз: Стримінг і розмови"), [
      q(
        "stream-what-faster",
        L("What does streaming speed up?", "Що пришвидшує стримінг?"),
        [
          L("The whole answer: it's generated several times faster", "Усю відповідь: її генерують у кілька разів швидше"),
          L("The time until the first words appear", "Час до появи перших слів"),
          L("The reading of the request by the model", "Читання запиту моделлю"),
          L("Nothing, but it makes an answer cheaper", "Нічого, зате відповідь стає дешевшою"),
        ],
        "b",
        L("The last word comes at the same time as without a stream, and the price is the same. But a person begins to read at once.", "Останнє слово з'являється тоді ж, коли й без потоку, і ціна та сама. Але людина починає читати одразу."),
      ),
      q(
        "stream-error",
        L("A stream has been going for 10 seconds, and the event error arrives. The HTTP status was 200. What should the app do?", "Потік триває 10 секунд, і приходить подія error. HTTP-статус був 200. Що має зробити застосунок?"),
        [
          L("Nothing: the status 200 means that the answer has been received", "Нічого: статус 200 означає, що відповідь отримано"),
          L("Wait: after an error a stream always goes on by itself", "Чекати: після помилки потік завжди продовжується сам"),
          L("Save the text as a complete answer, because it's already been shown", "Зберегти текст як повну відповідь, адже його вже показано"),
          L("Mark the answer as unfinished and offer to try again", "Позначити відповідь незавершеною й запропонувати спробувати ще"),
        ],
        "d",
        L("The status is sent before the first token, so it knows nothing about later failures. An answer is complete only after the last event.", "Статус надсилають до першого токена, тож він нічого не знає про пізніші збої. Відповідь повна лише після останньої події."),
      ),
      q(
        "stream-json",
        L("The arguments of a tool arrive in pieces such as {\"num and ber\": 10. When can they be parsed and used?", "Аргументи інструмента надходять частинами, як-от {\"num і ber\": 10. Коли їх можна розібрати й використати?"),
        [
          L("After the block has ended and the stop reason has turned out to be tool_use", "Після завершення блоку, коли причиною зупинки виявиться tool_use"),
          L("After each piece, by adding the missing brace", "Після кожної частини, дописуючи дужку, якої бракує"),
          L("As soon as the name of the first argument is known", "Щойно стане відома назва першого аргументу"),
          L("Never: tools don't work together with streaming", "Ніколи: інструменти не працюють разом зі стримінгом"),
        ],
        "a",
        L("Half of 1042 is 10, and that's a valid number of another order. A piece may be shown on the screen, but not carried out.", "Половина від 1042 — це 10, і це правильний номер іншого замовлення. Частину можна показати на екрані, але не виконати."),
      ),
      q(
        "chat-cost",
        L("Each turn of a chat adds 500 tokens, and nothing is cut. How does the number of input tokens for the whole chat grow?", "Кожен хід чату додає 500 токенів, і нічого не скорочують. Як зростає кількість вхідних токенів за весь чат?"),
        [
          L("It doesn't grow: the provider remembers the earlier messages", "Не зростає: провайдер пам'ятає попередні повідомлення"),
          L("Linearly: twice as many turns, twice as many tokens", "Лінійно: удвічі більше ходів — удвічі більше токенів"),
          L("As a square: twice as many turns, about four times as many tokens", "Як квадрат: удвічі більше ходів — приблизно вчетверо більше токенів"),
          L("As a logarithm: each next turn costs less than the one before it", "Як логарифм: кожен наступний хід дешевший за попередній"),
        ],
        "c",
        L("Each request contains the whole history: 500 + 1000 + 1500… A cache makes repeated reading cheaper but doesn't change the shape of the growth.", "Кожен запит містить усю історію: 500 + 1000 + 1500… Кеш робить повторне читання дешевшим, але не змінює характеру зростання."),
      ),
      q(
        "chat-pairs",
        L("An app deletes the oldest messages one by one, and sometimes the API returns the error 400. What's the likely reason?", "Застосунок видаляє найстаріші повідомлення по одному, і іноді API повертає помилку 400. Яка ймовірна причина?"),
        [
          L("The history has become shorter than the provider allows", "Історія стала коротшою, ніж дозволяє провайдер"),
          L("The model noticed the change and refused to continue", "Модель помітила зміну й відмовилася продовжувати"),
          L("The system prompt has moved into the middle of the history", "Системний промпт опинився посередині історії"),
          L("A tool_result has been left without its tool_use", "Залишився tool_result без свого tool_use"),
        ],
        "d",
        L("A call and its result are inseparable. So a history is cut by whole turns, from one question of the user to the next.", "Виклик і його результат нероздільні. Тому історію ріжуть цілими ходами, від одного питання користувача до наступного."),
      ),
      q(
        "chat-summary",
        L("What must not be entrusted to a summary of an old conversation? Choose all that apply.", "Чого не можна довіряти підсумку старої розмови? Виберіть усі правильні варіанти."),
        [
          L("The exact numbers of orders and sums", "Точних номерів замовлень і сум"),
          L("The general topic of the conversation", "Загальної теми розмови"),
          L("The fact that the user has agreed to a payment", "Факту, що користувач погодився на оплату"),
          L("The tone in which the user prefers to talk", "Тону, в якому користувач воліє спілкуватися"),
        ],
        ["a", "c"],
        L("A summary is written by a model: it may lose or distort something. Keep facts and consents in a database, in separate fields.", "Підсумок пише модель: вона може щось загубити чи спотворити. Факти та згоди зберігайте в базі даних, в окремих полях."),
      ),
    ]),
  ],
};
