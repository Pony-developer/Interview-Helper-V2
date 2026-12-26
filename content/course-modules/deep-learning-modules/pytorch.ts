import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const MODULE_CHECKS = py`
class Linear(Module):
    def __init__(self, n_in, n_out, rng):
        super().__init__()
        self.weight = Parameter(rng.normal(size=(n_in, n_out)))
        self.bias = Parameter(np.zeros(n_out))

class Noise(Module):                              # behaves differently in training, like dropout
    def forward(self, x):
        return x + 100 if self.training else x

class Block(Module):
    def __init__(self, rng):
        super().__init__()
        self.first = Linear(3, 4, rng)
        self.noise = Noise()
        self.steps = 5                            # not a parameter

class Model(Module):
    def __init__(self, rng):
        super().__init__()
        self.block = Block(rng)
        self.head = Linear(4, 2, rng)
        self.scale = Parameter(np.ones(1))

    def forward(self, x):
        h = self.block.noise(x @ self.block.first.weight.data + self.block.first.bias.data)
        return (h @ self.head.weight.data + self.head.bias.data) * self.scale.data

model = Model(np.random.default_rng(0))
for name, p in model.named_parameters():
    print(name, p.data.shape)
print("numbers in total:", sum(p.data.size for p in model.parameters()))

x = np.ones((1, 3))
noisy = model(x)
print("eval returns the model:", model.eval() is model, "| reaches the inner parts:", not model.block.noise.training, not np.allclose(model(x), noisy))
model.train()
print("train turns it back:", np.allclose(model(x), noisy))

for p in model.parameters():
    p.grad = np.ones_like(p.data)
optimizer = SGD(model.parameters(), lr=0.1, momentum=0.9)
before = model.scale.data.copy()
optimizer.step()
print("after the first step:", (model.scale.data - before).round(3).tolist())
optimizer.step()
print("after the second:", (model.scale.data - before).round(3).tolist())
optimizer.zero_grad()
print("gradients are cleared:", all(p.grad is None for p in model.parameters()))
model.scale.grad = np.ones(1)
optimizer.step()
print("without a gradient nothing moves, with one it does:", (model.scale.data - before).round(3).tolist())

saved = model.state_dict()
other = Model(np.random.default_rng(1))
other.load_state_dict(saved)
print("a loaded copy answers the same:", np.allclose(other(x), model(x)))
other.scale.data[0] = 77
print("the copy is independent:", "scale" in saved and saved["scale"][0] != 77 and model.scale.data[0] != 77)
saved.pop("head.bias", None)
try:
    other.load_state_dict(saved | {"extra": np.zeros(1)})
except KeyError as error:
    print("KeyError:", error.args[0])
`;

const LOADER_CHECKS = py`
data = [([i] * (i % 4 + 1), i % 2) for i in range(10)]
loader = DataLoader(data, 4)
print("batches:", len(loader), [[label for _, label in batch] for batch in loader])
print("drop_last:", len(DataLoader(data, 4, drop_last=True)), [len(b) for b in DataLoader(data, 4, drop_last=True)])

mixed = DataLoader(data, 4, shuffle=True, seed=0)
first, second = ([row[0][0] for batch in mixed for row in batch] for _ in range(2))
print("each epoch has a new order:", first != second, "| nothing is lost:", sorted(first) == sorted(second) == list(range(10)))
again = DataLoader(data, 4, shuffle=True, seed=0)
print("the same seed, the same order:", [row[0][0] for batch in again for row in batch] == first)

tokens, mask, labels = pad([([5, 6, 7], 1), ([8], 0)])
print(tokens.tolist(), mask.tolist(), labels.tolist())
print("shapes:", [t.shape for t, _, _ in DataLoader(data, 4, collate=pad)])
print("only real tokens:", masked_mean(np.array([[1.0, 2.0, 3.0], [10.0, 99.0, 99.0]]), mask).tolist())

batches = [(np.ones(4), np.ones(4)), (np.ones(1), np.zeros(1))]
print("four right of five:", evaluate(lambda x: x, batches))
history = [0.9, 0.7, 0.6, 0.65, 0.62, 0.61, 0.3]
print("best epoch, stopped after:", early_stop(history, patience=3), early_stop([3.0, 2.0, 1.0], patience=3))
`;

export const pytorchModule: ModuleDef = {
  slug: "pytorch",
  title: L("PyTorch", "PyTorch"),
  slides: [
    lecture("pytorch-basics", L("Tensors, autograd and modules", "Тензори, autograd і модулі")),
    pyPractice({
      slug: "mini-torch",
      title: L("Practice: Write nn.Module yourself", "Практика: Напишіть nn.Module самі"),
      starter: py`import numpy as np

class Parameter:
    def __init__(self, data):
        self.data, self.grad = np.asarray(data, float), None

class Module:
    def __init__(self):
        self.training = True

    def __call__(self, *inputs):
        return self.forward(*inputs)

    def named_parameters(self, prefix=""):
        """Yields ("block.first.weight", parameter): the attributes in the order in which they were created,
        going into the modules inside."""
        # TODO
        yield from []

    def parameters(self):
        # TODO
        return []

    def train(self, mode=True):
        """Sets training here and in all the modules inside. Returns self."""
        # TODO
        return self

    def eval(self):
        # TODO
        return self

    def state_dict(self):
        """{name: a copy of the numbers}"""
        # TODO
        return {name: p.data for name, p in self.named_parameters()}

    def load_state_dict(self, state):
        """Copies the numbers into the parameters. If the names differ: KeyError("missing [...], unexpected [...]"), sorted."""
        # TODO

class SGD:
    def __init__(self, parameters, lr, momentum=0.0):
        self.parameters, self.lr, self.momentum = list(parameters), lr, momentum
        # TODO

    def step(self):
        """v = momentum · v + grad (at first v = 0), data −= lr · v. Parameters without a gradient are skipped."""
        # TODO

    def zero_grad(self):
        """Every grad becomes None."""
        # TODO

# ---- Checks: don't change the code below ----${MODULE_CHECKS}`,
      solution: py`import numpy as np

class Parameter:
    def __init__(self, data):
        self.data, self.grad = np.asarray(data, float), None

class Module:
    def __init__(self):
        self.training = True

    def __call__(self, *inputs):
        return self.forward(*inputs)

    def named_parameters(self, prefix=""):
        """Yields ("block.first.weight", parameter): the attributes in the order in which they were created,
        going into the modules inside."""
        for name, value in vars(self).items():
            if isinstance(value, Parameter):
                yield prefix + name, value
            elif isinstance(value, Module):
                yield from value.named_parameters(prefix + name + ".")

    def parameters(self):
        return [p for _, p in self.named_parameters()]

    def train(self, mode=True):
        """Sets training here and in all the modules inside. Returns self."""
        self.training = mode
        for value in vars(self).values():
            if isinstance(value, Module):
                value.train(mode)
        return self

    def eval(self):
        return self.train(False)

    def state_dict(self):
        """{name: a copy of the numbers}"""
        return {name: p.data.copy() for name, p in self.named_parameters()}

    def load_state_dict(self, state):
        """Copies the numbers into the parameters. If the names differ: KeyError("missing [...], unexpected [...]"), sorted."""
        own = dict(self.named_parameters())
        missing, unexpected = sorted(own.keys() - state.keys()), sorted(state.keys() - own.keys())
        if missing or unexpected:
            raise KeyError(f"missing {missing}, unexpected {unexpected}")
        for name, p in own.items():
            p.data = state[name].copy()

class SGD:
    def __init__(self, parameters, lr, momentum=0.0):
        self.parameters, self.lr, self.momentum = list(parameters), lr, momentum
        self.velocity = [np.zeros_like(p.data) for p in self.parameters]

    def step(self):
        """v = momentum · v + grad (at first v = 0), data −= lr · v. Parameters without a gradient are skipped."""
        for i, p in enumerate(self.parameters):
            if p.grad is not None:
                self.velocity[i] = self.momentum * self.velocity[i] + p.grad
                p.data = p.data - self.lr * self.velocity[i]

    def zero_grad(self):
        """Every grad becomes None."""
        for p in self.parameters:
            p.grad = None

# ---- Checks: don't change the code below ----${MODULE_CHECKS}`,
      expectedOutput: "block.first.weight (3, 4)\nblock.first.bias (4,)\nhead.weight (4, 2)\nhead.bias (2,)\nscale (1,)\nnumbers in total: 27\neval returns the model: True | reaches the inner parts: True True\ntrain turns it back: True\nafter the first step: [-0.1]\nafter the second: [-0.29]\ngradients are cleared: True\nwithout a gradient nothing moves, with one it does: [-0.561]\na loaded copy answers the same: True\nthe copy is independent: True\nKeyError: missing ['head.bias'], unexpected ['extra']\n",
    }),
    lecture("training-loop", L("The training loop", "Цикл навчання")),
    pyPractice({
      slug: "write-data-loader",
      title: L("Practice: Batches, padding and evaluation", "Практика: Пакети, доповнення й оцінювання"),
      starter: py`import math
import numpy as np

class DataLoader:
    """Goes over the data in batches. Every new pass with shuffle has a new order, from one generator with the given seed."""

    def __init__(self, data, batch_size, shuffle=False, seed=0, drop_last=False, collate=list):
        self.data, self.batch_size, self.shuffle, self.drop_last, self.collate = data, batch_size, shuffle, drop_last, collate
        self.rng = np.random.default_rng(seed)

    def __len__(self):
        """The number of batches in a pass."""
        # TODO
        return 0

    def __iter__(self):
        """Yields collate([rows of the batch])."""
        # TODO
        yield from []

def pad(rows):
    """[(list of tokens, label), …] -> tokens (the short ones are filled with zeros on the right),
    mask (1 for real tokens, 0 for filled ones) and labels, all three are arrays."""
    # TODO
    return np.zeros((len(rows), 1), int), np.ones((len(rows), 1), int), np.zeros(len(rows), int)

def masked_mean(values, mask):
    """For each row the mean of only those values where the mask is 1."""
    # TODO
    return values.mean(axis=1)

def evaluate(model, batches):
    """The share of right answers over all the examples of the batches (x, y). The batches may differ in size."""
    # TODO
    return 0.0

def early_stop(losses, patience):
    """(number of the best epoch, number of the epoch after which we stop), from 1. We stop when the best loss
    hasn't improved for patience epochs in a row, or when the epochs are over."""
    # TODO
    return len(losses), len(losses)

# ---- Checks: don't change the code below ----${LOADER_CHECKS}`,
      solution: py`import math
import numpy as np

class DataLoader:
    """Goes over the data in batches. Every new pass with shuffle has a new order, from one generator with the given seed."""

    def __init__(self, data, batch_size, shuffle=False, seed=0, drop_last=False, collate=list):
        self.data, self.batch_size, self.shuffle, self.drop_last, self.collate = data, batch_size, shuffle, drop_last, collate
        self.rng = np.random.default_rng(seed)

    def __len__(self):
        """The number of batches in a pass."""
        count = len(self.data) / self.batch_size
        return math.floor(count) if self.drop_last else math.ceil(count)

    def __iter__(self):
        """Yields collate([rows of the batch])."""
        order = self.rng.permutation(len(self.data)) if self.shuffle else range(len(self.data))
        for i in range(len(self)):
            yield self.collate([self.data[j] for j in order[i * self.batch_size : (i + 1) * self.batch_size]])

def pad(rows):
    """[(list of tokens, label), …] -> tokens (the short ones are filled with zeros on the right),
    mask (1 for real tokens, 0 for filled ones) and labels, all three are arrays."""
    longest = max(len(tokens) for tokens, _ in rows)
    tokens = np.array([t + [0] * (longest - len(t)) for t, _ in rows])
    mask = np.array([[1] * len(t) + [0] * (longest - len(t)) for t, _ in rows])
    return tokens, mask, np.array([label for _, label in rows])

def masked_mean(values, mask):
    """For each row the mean of only those values where the mask is 1."""
    return (values * mask).sum(axis=1) / mask.sum(axis=1)

def evaluate(model, batches):
    """The share of right answers over all the examples of the batches (x, y). The batches may differ in size."""
    right = total = 0
    for x, y in batches:
        right += int((model(x) == y).sum())
        total += len(y)
    return right / total

def early_stop(losses, patience):
    """(number of the best epoch, number of the epoch after which we stop), from 1. We stop when the best loss
    hasn't improved for patience epochs in a row, or when the epochs are over."""
    best = 0
    for epoch, loss in enumerate(losses):
        if loss < losses[best]:
            best = epoch
        elif epoch - best >= patience:
            return best + 1, epoch + 1
    return best + 1, len(losses)

# ---- Checks: don't change the code below ----${LOADER_CHECKS}`,
      expectedOutput: "batches: 3 [[0, 1, 0, 1], [0, 1, 0, 1], [0, 1]]\ndrop_last: 2 [4, 4]\neach epoch has a new order: True | nothing is lost: True\nthe same seed, the same order: True\n[[5, 6, 7], [8, 0, 0]] [[1, 1, 1], [1, 0, 0]] [1, 0]\nshapes: [(4, 4), (4, 4), (2, 2)]\nonly real tokens: [2.0, 10.0]\nfour right of five: 0.8\nbest epoch, stopped after: (3, 6) (3, 3)\n",
    }),
    quiz("pytorch-quiz", L("Quiz: PyTorch", "Квіз: PyTorch"), [
      q(
        "zero-grad",
        L("What happens if you forget `optimizer.zero_grad()`?", "Що буде, якщо забути `optimizer.zero_grad()`?"),
        [
          L("PyTorch raises an error at the second call of `backward()`", "PyTorch кине помилку на другому виклику `backward()`"),
          L("The gradients of all the past batches add up", "Градієнти всіх минулих пакетів додаються"),
          L("The weights stay as they were, as no step is taken", "Ваги лишаються, якими були, бо кроку не буде"),
          L("Nothing, `step()` clears the gradients after itself", "Нічого, `step()` сам очищає за собою градієнти"),
        ],
        "b",
        L("`backward()` adds to `.grad` and doesn't replace it. On purpose this is used to collect a large batch out of small ones", "`backward()` додає до `.grad`, а не замінює. Навмисно цим користуються, щоб зібрати великий пакет із малих"),
      ),
      q(
        "eval",
        L("What does `model.eval()` do?", "Що робить `model.eval()`?"),
        [
          L("Computes the metrics on the validation data", "Обчислює метрики на валідаційних даних"),
          L("Turns off the gradients to save memory", "Вимикає градієнти, щоб заощадити пам'ять"),
          L("Freezes all the weights until the next training", "Заморожує всі ваги до наступного навчання"),
          L("Switches dropout and batch norm to work mode", "Перемикає dropout і batch norm у робочий режим"),
        ],
        "d",
        L("Gradients are turned off separately, by `torch.no_grad()` or `torch.inference_mode()`. For a check you need both", "Градієнти вимикають окремо, через `torch.no_grad()` чи `torch.inference_mode()`. Для перевірки потрібне й те, і те"),
      ),
      q(
        "device",
        L("\"Expected all tensors to be on the same device\". What's the matter?", "«Expected all tensors to be on the same device». У чому річ?"),
        [
          L("The model is on the graphics card, and the batch isn't", "Модель на відеокарті, а пакет ні"),
          L("The graphics card has run out of memory for the batch", "На відеокарті закінчилася пам'ять для пакета"),
          L("The tensors have different shapes along the first axis", "Тензори мають різні форми вздовж першої осі"),
          L("PyTorch was installed without support for graphics cards", "PyTorch установлено без підтримки відеокарт"),
        ],
        "a",
        L("Move both: `model.to(device)` once, `x = x.to(device)` for each batch", "Перенесіть обидва: `model.to(device)` один раз, `x = x.to(device)` для кожного пакета"),
      ),
      q(
        "shuffle",
        L("Where is `shuffle=True` needed?", "Де потрібен `shuffle=True`?"),
        [
          L("Everywhere, otherwise the metrics will be wrong", "Усюди, інакше метрики будуть хибними"),
          L("Only for validation, so that it's more honest", "Лише для валідації, щоб вона була чеснішою"),
          L("In the training data", "У навчальних даних"),
          L("Nowhere, the order of the examples plays no part", "Ніде, порядок прикладів ні на що не впливає"),
        ],
        "c",
        L("If all the cats go first and then all the dogs, each batch pulls in its own direction. For a check the order doesn't matter", "Якщо спершу йдуть усі коти, а потім усі собаки, кожен пакет тягне у свій бік. Для перевірки порядок не важливий"),
      ),
      q(
        "loss-item",
        L("Memory grows with each step. In the loop there's `total += loss`. Why?", "Пам'ять росте з кожним кроком. У циклі є `total += loss`. Чому?"),
        [
          L("The numbers in the sum get longer with every step", "Числа в сумі довшають із кожним кроком"),
          L("The whole graph of computations is kept with `loss`", "Разом із `loss` зберігається весь граф обчислень"),
          L("Python never frees memory inside of a `for` loop", "Python ніколи не звільняє пам'ять усередині циклу `for`"),
          L("The optimizer saves the history of its steps in it", "Оптимізатор зберігає в ній історію своїх кроків"),
        ],
        "b",
        L("Write `total += loss.item()`: that's an ordinary number without a history", "Пишіть `total += loss.item()`: це звичайне число без історії"),
      ),
      q(
        "overfit-batch",
        L("Your new network doesn't learn. What's the quickest check?", "Нова мережа не вчиться. Яка перевірка найшвидша?"),
        [
          L("Train for ten times more epochs and compare", "Навчати вдесятеро більше епох і порівняти"),
          L("Take a network that has twice as many layers", "Узяти мережу, у якої вдвічі більше шарів"),
          L("Collect more data and start the training again", "Зібрати більше даних і почати навчання знову"),
          L("Try to overfit it on a single batch", "Спробувати перенавчити її на одному пакеті"),
        ],
        "d",
        L("If it can't bring the loss to nearly zero on ten examples, there's a mistake in the code and not a lack of data", "Якщо вона не може довести втрати майже до нуля на десяти прикладах, то помилка в коді, а не брак даних"),
      ),
    ]),
  ],
};
