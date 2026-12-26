Людина читає текст, а програмі потрібні поля. У курсі Python ви шукали JSON усередині приязної відповіді моделі. Сьогодні провайдер може **гарантувати** форму, і такий код потрібен набагато рідше.

## Три рівні надійності

1. **Прохання словами**: «відповідай у JSON». Працює майже завжди, крім випадків, коли модель додає «Ось ваш JSON:» або забуває лапку.
2. **Режим JSON**, якщо він є в провайдера: результат точно JSON, але з будь-якими полями.
3. **Вивід за схемою** (*structured outputs*): результат відповідає вашій JSON Schema, з правильними полями й типами.

Якщо доступний третій рівень, користуйтеся ним.

## Як це працює

На кожному кроці модель дає ймовірності всіх токенів. Провайдер викреслює ті, що порушили б схему, і обирає серед решти:

```python
def choose(scores, allowed):
    left = {token: p for token, p in scores.items() if token in allowed}
    total = sum(left.values())
    return {token: round(p / total, 2) for token, p in left.items()}

scores = {"Sure": 0.55, "refund": 0.24, "delivery": 0.16, "Refund": 0.05}
print("free:", max(scores, key=scores.get))
print("by the schema:", choose(scores, {"refund", "delivery", "other"}))
```

```text
free: Sure
by the schema: {'refund': 0.6, 'delivery': 0.4}
```

Модель хотіла почати із «Sure», але не змогла. Звідси і сила, і межа цього способу: неправильна **форма** неможлива, а неправильний **зміст** можливий, як і раніше. Якщо правильної відповіді в схемі взагалі немає, модель муситиме обрати неправильну.

## У коді

Опишіть відповідь моделлю Pydantic, а SDK зробить схему й перевірить результат:

```python
from typing import Literal
import anthropic
from pydantic import BaseModel, Field

class Ticket(BaseModel):
    summary: str = Field(description="What happened, one sentence")
    category: Literal["refund", "delivery", "product", "other"]
    order: str | None = Field(description="The order number as in the letter; null if there's none")

client = anthropic.Anthropic()
response = client.messages.parse(
    model="claude-opus-5-6",
    max_tokens=2000,
    messages=[{"role": "user", "content": "<letter>Order 1042 came broken!</letter>"}],
    output_format=Ticket,
)
if response.stop_reason != "end_turn":
    raise RuntimeError(f"no answer: {response.stop_reason}")
ticket = response.parsed_output
```

В OpenAI це `client.responses.parse(..., text_format=Ticket)` і `response.output_parsed`. У сирому запиті ви надсилаєте саму схему.

Причину зупинки треба перевіряти й тут: відповідь, обрізана через `max_tokens`, або відмова схемі не відповідає.

## Як проєктувати схему

Схема — частина промпта: модель читає назви й описи.

- **Зрозумілі назви.** `order_number` краще за `num`; опис пояснює неочевидне.
- **`Literal` замість довільного рядка** всюди, де є перелік. І завжди `other`: життя ширше за ваш перелік.
- **`null` для того, чого може не бути.** Обов'язковий рядок без виходу — це наказ вигадувати.
- **Докази перед висновком.** Поля зазвичай пишуться в порядку схеми: спершу цитати й причина, потім вердикт.
- **Плоска й невелика.** Двадцять вкладених полів гірші за два запити по десять.
- **Одне значення на поле.** `date` чого: замовлення, доставки чи листа?

## Обмеження схем

Провайдери підтримують **частину** JSON Schema. Типовий набір обмежень:

- кожен об'єкт потребує `additionalProperties: false`, і часто всі поля мають бути в `required`;
- межі на кшталт `minimum`, `maxLength` і `pattern` можуть не підтримуватися;
- словники з довільними ключами й рекурсія не підтримуються або обмежені.

Тож перед надсиланням схему змінюють: необов'язкові поля стають «значення або `null`», а межі переходять в опис. Частину цього роблять за вас SDK. У практиці ви зробите це самі, і тоді жодна помилка зі словами «invalid schema» вас не здивує. Межі однаково треба перевіряти після відповіді, і це робить Pydantic.

До того ж перший запит із новою схемою повільніший: провайдер готує її та певний час зберігає. Тож не генеруйте унікальну схему для кожного запиту.
