Напишіть каркас PyTorch: клас, від якого успадковують усі мережі, та оптимізатор. `Parameter` готовий: у нього є `data` та `grad`.

`Module`:

- `named_parameters(prefix)`: генератор пар (назва, параметр). Перегляньте атрибути об'єкта (`vars(self)`) у порядку їх створення. Якщо атрибут — `Parameter`, віддайте його; якщо інший `Module`, зайдіть усередину, а назви отримають префікс із крапкою: `block.first.weight`;
- `parameters()`: список самих параметрів;
- `train(mode=True)` ставить `training` тут і в усіх вкладених модулях, `eval()` — це `train(False)`. Обидва повертають `self`;
- `state_dict()`: назви й **копії** чисел;
- `load_state_dict(state)`: копіює числа в параметри. Якщо назви не збігаються — `KeyError` із текстом `missing [...], unexpected [...]` (відсортовані списки назв).

`SGD`:

- `step()`: `v = momentum · v + grad`, `data −= lr · v`. У кожного параметра своє `v`, спершу нулі. Параметри, у яких `grad` — `None`, пропускайте;
- `zero_grad()`: кожен `grad` стає `None`.

## Очікуваний результат

```text
block.first.weight (3, 4)
block.first.bias (4,)
head.weight (4, 2)
head.bias (2,)
scale (1,)
numbers in total: 27
eval returns the model: True | reaches the inner parts: True True
train turns it back: True
after the first step: [-0.1]
after the second: [-0.29]
gradients are cleared: True
without a gradient nothing moves, with one it does: [-0.561]
a loaded copy answers the same: True
the copy is independent: True
KeyError: missing ['head.bias'], unexpected ['extra']
```
