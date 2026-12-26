A ready model does almost what's needed. Almost. Should it be trained further, and how can it be done if it has billions of parameters?

## First, is it needed

Try in order, from cheap to expensive:

1. **A better prompt**, with examples.
2. **Search in documents** (RAG), if the model lacks facts.
3. **Fine-tuning**, if it lacks a **skill**: a constant format, a style, a narrow classification, a rare language, or if a large model has to be replaced by a small and cheap one.

Fine-tuning is a poor way to teach facts: they're remembered badly, can't be updated and are mixed with inventions.

## Classic fine-tuning

For a small encoder everything is trained, with a small learning rate, for a few epochs:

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

Why is the rate so small? With large steps the network forgets what it was taught before. This is called **catastrophic forgetting**.

## LoRA

A model of 7 billion can't be trained this way at home: for every parameter you need the weight, the gradient and two numbers of Adam, about 16 bytes. That's over 100 GB.

The idea of **LoRA** (low-rank adaptation): freeze the weights and train only a **correction**, and not a full one but a product of two narrow matrices:

```text
answer = x W + x A B · (alpha / r),    W: 4096 × 4096,  A: 4096 × 8,  B: 8 × 4096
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

It turns out that to adapt to a new task, a correction of a low rank is enough. `B` is filled with zeros at the start, so the training begins with the unchanged model.

```python
from peft import LoraConfig, TaskType, get_peft_model

config = LoraConfig(task_type=TaskType.CAUSAL_LM, r=8, lora_alpha=16, lora_dropout=0.05, target_modules=["q_proj", "v_proj"])
model = get_peft_model(model, config)
model.print_trainable_parameters()
```

What else is convenient:

- an adapter weighs megabytes and not gigabytes, so one model can serve dozens of tasks;
- after training it can be merged into the weights (`merge_and_unload()`), and then there's no slowdown;
- there's less risk of spoiling the model.

What to tune: the rank (8–64), `lora_alpha` (the strength, often twice the rank), and the learning rate, which is higher than usual here, about 1e-4…2e-4.

## QLoRA

The frozen weights are only read, so they can be kept in 4 bits, while the adapters are trained in 16. So a model of 7–8 billion can be trained on one card with 12–16 GB:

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

## Data decides

- **Hundreds of excellent** examples are better than tens of thousands of average ones. The model will copy everything, including mistakes and tone.
- The examples must look like real requests, including the inconvenient ones, where the right answer is "I don't know".
- Put a **test set** aside at once and measure the original model on it. Otherwise there's nothing to compare with.
- Don't leave personal data in the examples: the model can remember it and tell it to someone else.

## Distillation

Another way to a small model: a large **teacher** marks many examples, and a small **student** learns to answer in the same way. If the teacher's probabilities are available, it's better to learn from them than from the final answers: "80% a cat, 15% a lynx" tells more than "a cat".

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

Before you train on the answers of someone else's API, read its terms: many forbid it.

## After the training

Compare three things on the same test: the original model with a good prompt, the fine-tuned one, and a large model through an API. Check also what you didn't teach: whether the model has forgotten how to do other things and hasn't become less careful. And remember that a base model will be updated, and the fine-tuning will have to be repeated: this is a constant cost and not a single one.
