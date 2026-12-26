Сьогодні проєкт рідко починається з навчання. Він починається з пошуку моделі, яка вже вміє майже все потрібне.

## Hub

**Hugging Face** — це сховище моделей і датасетів та кілька бібліотек для роботи з ними. У кожної моделі є сторінка з карткою: на чому її навчили, що вона вміє, яка в неї ліцензія.

Найшвидший спосіб щось спробувати — `pipeline`:

```python
from transformers import pipeline

classify = pipeline("text-classification", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
classify("The delivery was late, but the support was great")      # [{'label': …, 'score': …}]

find = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
find("My card was charged twice", candidate_labels=["payment", "delivery", "account"])
```

Друга розкладає за темами, яких її ніколи не вчили: перевіряє, чи випливає з тексту фраза «цей текст про оплату». Це зручно для першої версії без розмічених даних.

Називайте модель самі. Без назви береться типова, і з новою версією бібліотеки вона може змінитися.

## Модель і токенізатор

Коли потрібно більше контролю, беріть їх окремо. Назви класів починаються з `Auto`, а архітектуру знаходять за описом:

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

name = "Qwen/Qwen3-0.6B"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(name, dtype="auto", device_map="auto")

messages = [{"role": "user", "content": "Explain attention in one sentence."}]
inputs = tokenizer.apply_chat_template(messages, add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)
output = model.generate(**inputs, max_new_tokens=200)
print(tokenizer.decode(output[0, inputs["input_ids"].shape[1]:], skip_special_tokens=True))
```

- `AutoModel` дає вектори, `AutoModelForSequenceClassification` — класи, `AutoModelForCausalLM` — наступний токен.
- Токенізатор має бути **від тієї самої моделі**.
- `apply_chat_template` оформлює повідомлення спеціальними токенами, які модель бачила в навчанні.
- `device_map="auto"` розкладає модель на доступні карти (потребує бібліотеки `accelerate`).

## Чи вміститься?

Пам'ять для ваг — це кількість параметрів, помножена на кількість байтів у числі:

```python
bytes_per = {"float32": 4, "bfloat16": 2, "int8": 1, "4 bits": 0.5}
for name, billions in {"BERT base": 0.11, "8 billion": 8, "70 billion": 70}.items():
    print(f"{name:10}", {kind: f"{billions * size:.1f} GB" for kind, size in bytes_per.items()})
```

```text
BERT base  {'float32': '0.4 GB', 'bfloat16': '0.2 GB', 'int8': '0.1 GB', '4 bits': '0.1 GB'}
8 billion  {'float32': '32.0 GB', 'bfloat16': '16.0 GB', 'int8': '8.0 GB', '4 bits': '4.0 GB'}
70 billion {'float32': '280.0 GB', 'bfloat16': '140.0 GB', 'int8': '70.0 GB', '4 bits': '35.0 GB'}
```

До цього додайте KV-кеш і 10–20% запасу. На карті з 24 ГБ модель на 8 мільярдів працює в 16 бітах, а на 70 мільярдів не вміщується навіть у 4.

## Квантування

Щоб зберігати ваги у 8 чи 4 бітах замість 16, їх округлюють до невеликого набору значень. У кожної групи ваг свій **масштаб**:

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier

X, y = load_digits(return_X_y=True)
X = X / 16
network = MLPClassifier(64, max_iter=400, random_state=0).fit(X[:1200], y[:1200])
original = [w.copy() for w in network.coefs_]
print("float64:", round(network.score(X[1200:], y[1200:]), 3))
for bits in (8, 4, 3, 2):
    limit = 2 ** (bits - 1) - 1
    network.coefs_ = [np.round(w / (s := np.abs(w).max(axis=0) / limit)) * s for w in original]
    print(bits, "bits:", round(network.score(X[1200:], y[1200:]), 3))
```

```text
float64: 0.928
8 bits: 0.928
4 bits: 0.923
3 bits: 0.925
2 bits: 0.781
```

Точності у вагах із великим запасом, тож 8 бітів не коштують майже нічого, а 4 зазвичай трохи. Якщо бітів ще менше, якість рано чи пізно різко падає: тут це стається на 2 бітах.

```python
from transformers import BitsAndBytesConfig

config = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.bfloat16)
model = AutoModelForCausalLM.from_pretrained(name, quantization_config=config, device_map="auto")
```

Трапляться вам і готові квантовані файли: **GPTQ** та **AWQ** для відеокарт, **GGUF** для llama.cpp та Ollama на звичайних комп'ютерах.

## Як обрати модель

1. **Ліцензія.** «Відкриті ваги» можуть забороняти чи обмежувати комерційне використання.
2. **Розмір**, за вашою пам'яттю та дозволеною затримкою.
3. **Мова.** Перевіряйте українською, а не англійською.
4. **Власний тест.** Від тридцяти до ста справжніх прикладів із правильними відповідями скажуть більше за будь-який публічний рейтинг.
5. **Безпека файлів.** Беріть `safetensors` і не вмикайте `trust_remote_code=True`, не прочитавши коду: це чужа програма на вашому комп'ютері.

І порівняйте з готовим API. Для малих обсягів він зазвичай дешевший за власну відеокарту, яка вночі простоює.
