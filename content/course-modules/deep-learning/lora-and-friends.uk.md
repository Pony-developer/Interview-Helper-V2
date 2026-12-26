Готова модель робить майже те, що треба. Майже. Чи варто її довчати, і як це зробити, якщо в неї мільярди параметрів?

## Спершу: чи це потрібно

Пробуйте по порядку, від дешевого до дорогого:

1. **Кращий промпт**, із прикладами.
2. **Пошук у документах** (RAG), якщо моделі бракує фактів.
3. **Донавчання** (fine-tuning), якщо бракує **вміння**: сталого формату, стилю, вузької класифікації, рідкісної мови, або якщо велику модель треба замінити малою й дешевою.

Фактів донавчання вчить погано: вони погано запам'ятовуються, їх не оновиш, і вони змішуються з вигадками.

## Класичне донавчання

У малому енкодері навчають усе, з малим темпом, кілька епох:

```python
from transformers import AutoModelForSequenceClassification, Trainer, TrainingArguments

model = AutoModelForSequenceClassification.from_pretrained("FacebookAI/xlm-roberta-base", num_labels=5)
args = TrainingArguments(
    output_dir="topics", learning_rate=2e-5, num_train_epochs=3, per_device_train_batch_size=16,
    weight_decay=0.01, eval_strategy="epoch", save_strategy="epoch", load_best_model_at_end=True,
)
trainer = Trainer(model=model, args=args, train_dataset=train, eval_dataset=valid, processing_class=tokenizer)
trainer.train()
```

Чому темп такий малий? Із великими кроками мережа забуває те, чого її вчили раніше. Це називають **катастрофічним забуванням**.

## LoRA

Модель на 7 мільярдів удома так не навчиш: для кожного параметра потрібні вага, градієнт і два числа Adam, близько 16 байтів. Це понад 100 ГБ.

Ідея **LoRA** (low-rank adaptation): заморозити ваги й навчати лише **поправку**, та й то не повну, а добуток двох вузьких матриць:

```text
відповідь = x W + x A B · (alpha / r),    W: 4096 × 4096,  A: 4096 × 8,  B: 8 × 4096
```

```python
full = 4096 * 4096
for r in (4, 8, 16, 64):
    lora = r * (4096 + 4096)
    print(f"rank {r:2}: {lora:,} instead of {full:,}, {lora / full:.1%}")
```

```text
rank  4: 32,768 instead of 16,777,216, 0.2%
rank  8: 65,536 instead of 16,777,216, 0.4%
rank 16: 131,072 instead of 16,777,216, 0.8%
rank 64: 524,288 instead of 16,777,216, 3.1%
```

Виявляється, щоб пристосуватися до нової задачі, досить поправки низького рангу. `B` на старті заповнюють нулями, тож навчання починається з незміненої моделі.

```python
from peft import LoraConfig, TaskType, get_peft_model

config = LoraConfig(task_type=TaskType.CAUSAL_LM, r=8, lora_alpha=16, lora_dropout=0.05, target_modules=["q_proj", "v_proj"])
model = get_peft_model(model, config)
model.print_trainable_parameters()
```

Що ще зручно:

- адаптер важить мегабайти, а не гігабайти, тож одна модель може обслуговувати десятки задач;
- після навчання його можна влити у ваги (`merge_and_unload()`), і тоді сповільнення немає;
- менший ризик зіпсувати модель.

Що налаштовувати: ранг (8–64), `lora_alpha` (сила, часто вдвічі більша за ранг) і темп навчання, який тут вищий за звичний, близько 1e-4…2e-4.

## QLoRA

Заморожені ваги лише читають, тож їх можна тримати в 4 бітах, а адаптери навчати в 16. Так модель на 7–8 мільярдів можна навчити на одній карті з 12–16 ГБ:

```python
from trl import SFTConfig, SFTTrainer

trainer = SFTTrainer(
    model=model_in_4_bits,
    args=SFTConfig(output_dir="support-bot", max_length=1024, learning_rate=2e-4, num_train_epochs=2),
    train_dataset=dialogues,          # each row: {"messages": [{"role": "user", …}, {"role": "assistant", …}]}
    peft_config=config,
)
trainer.train()
trainer.save_model()                  # only the adapter
```

## Вирішують дані

- **Сотні чудових** прикладів кращі за десятки тисяч посередніх. Модель скопіює все, зокрема помилки й тон.
- Приклади мають бути схожі на справжні запити, зокрема й незручні, де правильна відповідь — «не знаю».
- Одразу відкладіть **тестовий набір** і виміряйте на ньому початкову модель. Інакше немає з чим порівнювати.
- Не лишайте в прикладах персональних даних: модель може їх запам'ятати й розповісти комусь іншому.

## Дистиляція

Інший шлях до малої моделі: великий **учитель** розмічає багато прикладів, а малий **учень** вчиться відповідати так само. Якщо доступні ймовірності вчителя, краще вчитися на них, а не на кінцевих відповідях: «80% кіт, 15% рись» каже більше, ніж «кіт».

```python
import numpy as np

softmax = lambda z, t=1.0: np.exp(z / t) / np.exp(z / t).sum()
teacher = np.array([6.0, 4.0, -2.0])                  # cat, lynx, bus
print("ordinary:  ", softmax(teacher).round(3))
print("softened: ", softmax(teacher, 3.0).round(3))    # a temperature of 3 shows what's similar to what
```

```text
ordinary:   [0.881 0.119 0.   ]
softened:  [0.632 0.324 0.044]
```

Перш ніж навчати на відповідях чужого API, прочитайте його умови: багато хто це забороняє.

## Після навчання

Порівняйте три речі на тому самому тесті: початкову модель із добрим промптом, донавчену і велику модель через API. Перевірте й те, чого не вчили: чи не розучилася модель робити інше й чи не стала менш обережною. І пам'ятайте, що базова модель оновиться, а донавчання доведеться повторити: це постійні витрати, а не одноразові.
