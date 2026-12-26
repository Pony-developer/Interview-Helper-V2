import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const LORA_CHECKS = py`
rng = np.random.default_rng(0)
W = rng.normal(size=(12, 10))
layer = LoRA(W, rank=3, alpha=6, rng=rng)
frozen = W.copy()
x = rng.normal(size=(20, 12))
print("shapes:", layer.A.shape, layer.B.shape, "| at the start nothing changes:", np.allclose(layer.forward(x), x @ W))

layer.B = rng.normal(size=(3, 10))
print("the correction works:", np.allclose(layer.forward(x) - x @ W, 2 * x @ layer.A @ layer.B))
target = rng.normal(size=(20, 10))
loss = lambda: ((layer.forward(x) - target) ** 2).mean()
layer.backward(2 * (layer.forward(x) - target) / target.size)
def numeric(a):
    g = np.zeros_like(a)
    for i in np.ndindex(a.shape):
        a[i] += 1e-6; up = loss()
        a[i] -= 2e-6; down = loss()
        a[i] += 1e-6
        g[i] = (up - down) / 2e-6
    return g
print("gradients:", np.allclose(layer.dA, numeric(layer.A), atol=1e-6), np.allclose(layer.dB, numeric(layer.B), atol=1e-6))

# The new task differs from the old one by a matrix of rank 2
layer = LoRA(W, rank=3, alpha=6, rng=rng)
X = rng.normal(size=(400, 12))
Y = X @ (W + rng.normal(size=(12, 2)) @ rng.normal(size=(2, 10)))
losses = tune(layer, X, Y, steps=400, lr=0.05)
print("steps:", len(losses), "| the loss fell more than 1000 times:", losses[-1] < losses[0] / 1000)
print("the main weights are untouched:", np.array_equal(layer.W, frozen))
print("merged gives the same:", layer.merged().shape, np.allclose(X @ layer.merged(), layer.forward(X)))
print("the rank of the correction:", np.linalg.matrix_rank(layer.merged() - W, tol=1e-6))

print("numbers to train in one layer 4096 × 4096:", lora_size(4096, 4096, 8), f"= {lora_size(4096, 4096, 8) / 4096**2:.2%}")
for method in ("full", "lora", "qlora"):
    print(f"{method:6} 7 billion: {training_memory_gb(7e9, method, trained=20e6):.1f} GB")
`;

const QUANT_CHECKS = py`
w = np.array([[0.5, -1.0, 0.25, 0.0], [0.01, 0.02, -0.04, 0.03]])
codes, scale = quantize(w, 8)
print(codes.tolist(), codes.dtype, scale.shape)
print("one scale for all:", quantize(w, 8, per_row=False)[0].tolist())
print("4 bits:", quantize(w, 4)[0].tolist())

rng = np.random.default_rng(0)
W = rng.normal(0, 0.02, (256, 512))
codes, scale = quantize(W, 8)
print("the error is at most half a step:", (np.abs(restore(codes, scale) - W) <= scale / 2 + 1e-12).all())
print("zero stays zero:", restore(*quantize(np.array([[0.0, 3.0]]), 4))[0, 0] == 0, "| an empty row doesn't break it:", np.isfinite(restore(*quantize(np.zeros((1, 4)), 8))).all())
errors = [relative_error(W, restore(*quantize(W, bits))) for bits in (8, 4, 2)]
print("errors:", [f"{e:.3f}" for e in errors])

W[:, 100] *= 40                                                   # one column with outliers, as in real models
print("outliers spoil a whole row:", f"{relative_error(np.delete(W, 100, 1), np.delete(restore(*quantize(W, 4)), 100, 1)):.2f}")
grouped = restore_groups(*quantize_groups(W, 4, 32), W.shape)
print("in groups of 32 only their neighbours:", f"{relative_error(np.delete(W, 100, 1), np.delete(grouped, 100, 1)):.2f}", grouped.shape)

for bits, group in ((16, None), (8, None), (4, 32)):
    print(f"7 billion in {bits:2} bits: {weights_gb(7e9, bits, group):.1f} GB")
print("what fits:", [best_bits(parameters, 24) for parameters in (7e9, 13e9, 30e9, 70e9)])
`;

export const fineTuningModule: ModuleDef = {
  slug: "fine-tuning",
  title: L("Ready models and fine-tuning", "Готові моделі та донавчання"),
  slides: [
    lecture("hugging-face", L("Ready models: Hugging Face", "Готові моделі: Hugging Face")),
    pyPractice({
      slug: "quantize-weights",
      title: L("Practice: Compress the weights", "Практика: Стисніть ваги"),
      starter: py`import numpy as np

def quantize(w, bits, per_row=True):
    """(codes, scale). With limit = 2^(bits − 1) − 1 the scale is max|w| / limit: its own for each row, of the shape (rows, 1),
    or one for all, (1, 1). Codes are round(w / scale), np.int8. Where all the weights are zeros, the scale is 1."""
    # TODO
    return np.zeros(w.shape, np.int8), np.ones((len(w), 1) if per_row else (1, 1))

def restore(codes, scale):
    # TODO
    return codes * 1.0

def relative_error(w, restored):
    """The length of the difference divided by the length of w (all the numbers as one vector), an ordinary number."""
    # TODO
    return 1.0

def quantize_groups(w, bits, size):
    """Cuts each row into groups of size numbers, each with its own scale: codes (all groups in a column, size), scale (groups, 1)."""
    # TODO
    return quantize(w, bits)

def restore_groups(codes, scale, shape):
    # TODO
    return np.zeros(shape)

def weights_gb(parameters, bits, group=None):
    """GB (1e9 bytes). If there are groups, each one also has a scale of 16 bits."""
    # TODO
    return 0.0

def best_bits(parameters, memory_gb):
    """The most exact of 16, 8 and 4 bits (4 with groups of 32) at which the weights take at most 80% of the memory, or None."""
    # TODO
    return None

# ---- Checks: don't change the code below ----${QUANT_CHECKS}`,
      solution: py`import numpy as np

def quantize(w, bits, per_row=True):
    """(codes, scale). With limit = 2^(bits − 1) − 1 the scale is max|w| / limit: its own for each row, of the shape (rows, 1),
    or one for all, (1, 1). Codes are round(w / scale), np.int8. Where all the weights are zeros, the scale is 1."""
    limit = 2 ** (bits - 1) - 1
    scale = np.abs(w).max(axis=1 if per_row else None, keepdims=True) / limit
    scale = np.where(scale == 0, 1.0, scale)
    return np.round(w / scale).astype(np.int8), scale

def restore(codes, scale):
    return codes * scale

def relative_error(w, restored):
    """The length of the difference divided by the length of w (all the numbers as one vector), an ordinary number."""
    return float(np.linalg.norm(restored - w) / np.linalg.norm(w))

def quantize_groups(w, bits, size):
    """Cuts each row into groups of size numbers, each with its own scale: codes (all groups in a column, size), scale (groups, 1)."""
    return quantize(w.reshape(-1, size), bits)

def restore_groups(codes, scale, shape):
    return restore(codes, scale).reshape(shape)

def weights_gb(parameters, bits, group=None):
    """GB (1e9 bytes). If there are groups, each one also has a scale of 16 bits."""
    return parameters * (bits + (16 / group if group else 0)) / 8 / 1e9

def best_bits(parameters, memory_gb):
    """The most exact of 16, 8 and 4 bits (4 with groups of 32) at which the weights take at most 80% of the memory, or None."""
    for bits, group in ((16, None), (8, None), (4, 32)):
        if weights_gb(parameters, bits, group) <= 0.8 * memory_gb:
            return bits
    return None

# ---- Checks: don't change the code below ----${QUANT_CHECKS}`,
      expectedOutput: "[[64, -127, 32, 0], [32, 64, -127, 95]] int8 (2, 1)\none scale for all: [[64, -127, 32, 0], [1, 3, -5, 4]]\n4 bits: [[4, -7, 2, 0], [2, 4, -7, 5]]\nthe error is at most half a step: True\nzero stays zero: True | an empty row doesn't break it: True\nerrors: ['0.007', '0.136', '0.843']\noutliers spoil a whole row: 0.84\nin groups of 32 only their neighbours: 0.23 (256, 512)\n7 billion in 16 bits: 14.0 GB\n7 billion in  8 bits: 7.0 GB\n7 billion in  4 bits: 3.9 GB\nwhat fits: [16, 8, 4, None]\n",
    }),
    lecture("lora-and-friends", L("Fine-tuning: LoRA and QLoRA", "Донавчання: LoRA та QLoRA")),
    pyPractice({
      slug: "write-lora",
      title: L("Practice: Write a LoRA layer", "Практика: Напишіть шар LoRA"),
      starter: py`import numpy as np

class LoRA:
    """answer = x @ W + x @ A @ B · alpha / rank. W is frozen."""

    def __init__(self, W, rank, alpha, rng):
        """A = rng.normal(0, 1 / √rank, (inputs, rank)), B = zeros (rank, outputs)."""
        self.W = W
        # TODO
        self.A, self.B, self.scale = np.zeros((len(W), rank)), np.zeros((rank, W.shape[1])), 1.0

    def forward(self, x):
        # TODO
        return x @ self.W

    def backward(self, g):
        """g is the gradient by the output of the last forward. Sets self.dA and self.dB."""
        # TODO
        self.dA, self.dB = np.zeros_like(self.A), np.zeros_like(self.B)

    def merged(self):
        """One matrix that gives the same answers. W doesn't change."""
        # TODO
        return self.W

def tune(layer, X, Y, steps, lr):
    """Gradient descent on all the data at once. The loss is the mean of the squares over all the numbers of the answer.
    Changes only A and B. Returns the list of losses, each before its step."""
    # TODO
    return [1.0] * steps

def lora_size(n_in, n_out, rank):
    """How many numbers are trained."""
    # TODO
    return 0

def training_memory_gb(parameters, method, trained):
    """GB (1e9 bytes) without the data and activations.
    "full": 16 bytes for each parameter (4 the weight, 4 the gradient, 8 the memory of Adam);
    "lora": 2 bytes for each frozen parameter and 16 for each trained one;
    "qlora": 0.5 bytes for each frozen parameter and 16 for each trained one."""
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${LORA_CHECKS}`,
      solution: py`import numpy as np

class LoRA:
    """answer = x @ W + x @ A @ B · alpha / rank. W is frozen."""

    def __init__(self, W, rank, alpha, rng):
        """A = rng.normal(0, 1 / √rank, (inputs, rank)), B = zeros (rank, outputs)."""
        self.W, self.scale = W, alpha / rank
        self.A, self.B = rng.normal(0, rank**-0.5, (len(W), rank)), np.zeros((rank, W.shape[1]))

    def forward(self, x):
        self.x = x
        return x @ self.W + x @ self.A @ self.B * self.scale

    def backward(self, g):
        """g is the gradient by the output of the last forward. Sets self.dA and self.dB."""
        self.dA = self.x.T @ (g @ self.B.T) * self.scale
        self.dB = (self.x @ self.A).T @ g * self.scale

    def merged(self):
        """One matrix that gives the same answers. W doesn't change."""
        return self.W + self.A @ self.B * self.scale

def tune(layer, X, Y, steps, lr):
    """Gradient descent on all the data at once. The loss is the mean of the squares over all the numbers of the answer.
    Changes only A and B. Returns the list of losses, each before its step."""
    losses = []
    for _ in range(steps):
        error = layer.forward(X) - Y
        losses.append(float((error**2).mean()))
        layer.backward(2 * error / error.size)
        layer.A = layer.A - lr * layer.dA
        layer.B = layer.B - lr * layer.dB
    return losses

def lora_size(n_in, n_out, rank):
    """How many numbers are trained."""
    return rank * (n_in + n_out)

def training_memory_gb(parameters, method, trained):
    """GB (1e9 bytes) without the data and activations.
    "full": 16 bytes for each parameter (4 the weight, 4 the gradient, 8 the memory of Adam);
    "lora": 2 bytes for each frozen parameter and 16 for each trained one;
    "qlora": 0.5 bytes for each frozen parameter and 16 for each trained one."""
    if method == "full":
        return parameters * 16 / 1e9
    return (parameters * {"lora": 2, "qlora": 0.5}[method] + trained * 16) / 1e9

# ---- Checks: don't change the code below ----${LORA_CHECKS}`,
      expectedOutput: "shapes: (12, 3) (3, 10) | at the start nothing changes: True\nthe correction works: True\ngradients: True True\nsteps: 400 | the loss fell more than 1000 times: True\nthe main weights are untouched: True\nmerged gives the same: (12, 10) True\nthe rank of the correction: 2\nnumbers to train in one layer 4096 × 4096: 65536 = 0.39%\nfull   7 billion: 112.0 GB\nlora   7 billion: 14.3 GB\nqlora  7 billion: 3.8 GB\n",
    }),
    quiz("fine-tuning-quiz", L("Quiz: Ready models and fine-tuning", "Квіз: Готові моделі та донавчання"), [
      q(
        "when",
        L("The model has to answer by the company's documents, which change every week. What do you begin with?", "Модель має відповідати за документами компанії, які змінюються щотижня. З чого почати?"),
        [
          L("Fine-tune the model on the documents once a week", "Щотижня донавчати модель на цих документах"),
          L("Train your own language model on the documents", "Навчити на документах власну мовну модель"),
          L("Find the needed pieces and put them into the prompt", "Знаходити потрібні шматки й класти їх у промпт"),
          L("Take a model with the largest number of parameters", "Узяти модель із найбільшою кількістю параметрів"),
        ],
        "c",
        L("Fine-tuning teaches how to answer much better than it teaches facts. Search with a prompt (RAG) is updated at once and can show the source", "Донавчання значно краще вчить, як відповідати, ніж фактів. Пошук із промптом (RAG) оновлюється відразу й може показати джерело"),
      ),
      q(
        "lora",
        L("What does LoRA train?", "Що навчає LoRA?"),
        [
          L("Two narrow matrices added to a frozen one", "Дві вузькі матриці, додані до замороженої"),
          L("Only the last layer of the model, everything else is deleted", "Лише останній шар моделі, а решту видаляють"),
          L("A random tenth of all the weights at each step", "Випадкову десяту частину всіх ваг на кожному кроці"),
          L("A small separate model that copies the large one", "Малу окрему модель, яка копіює велику"),
        ],
        "a",
        L("Their product is a correction of low rank. It has hundreds of times fewer numbers, so an adapter weighs megabytes, and there may be many for one model", "Їхній добуток — поправка низького рангу. Чисел у сотні разів менше, тож адаптер важить мегабайти, і до однієї моделі їх може бути багато"),
      ),
      q(
        "b-zero",
        L("Why is one of the matrices filled with zeros at the start in LoRA?", "Чому в LoRA одну з матриць на старті заповнюють нулями?"),
        [
          L("Zeros take up less memory on the graphics card", "Нулі займають менше пам'яті на відеокарті"),
          L("So that the gradients of both of them are the same", "Щоб градієнти обох були однаковими"),
          L("It isn't trained and is only needed for the shape", "Її не навчають, вона потрібна лише для форми"),
          L("The tuning begins from the unchanged model", "Донавчання починається з незміненої моделі"),
        ],
        "d",
        L("The correction A · B equals zero at first. If both were zeros, the gradients would be zero too, and nothing would be learned", "Поправка A · B спершу дорівнює нулю. Якби нулями були обидві, то й градієнти були б нульові, і нічого не вчилося б"),
      ),
      q(
        "memory",
        L("How much memory do the weights of a model with 8 billion parameters need in 4 bits?", "Скільки пам'яті потрібно вагам моделі на 8 мільярдів параметрів у 4 бітах?"),
        [L("About 1 GB", "Близько 1 ГБ"), L("About 4 GB", "Близько 4 ГБ"), L("About 16 GB", "Близько 16 ГБ"), L("About 32 GB", "Близько 32 ГБ")],
        "b",
        L("Half a byte per parameter. In 16 bits it would be 16 GB. Add the KV cache and a reserve", "Пів байта на параметр. У 16 бітах було б 16 ГБ. Додайте KV-кеш і запас"),
      ),
      q(
        "tokenizer",
        L("The model from the Hub loads without errors but writes nonsense. What do you check first?", "Модель із Hub завантажується без помилок, але пише нісенітниці. Що перевірити першим?"),
        [
          L("Whether the number of likes on its page is large enough", "Чи достатньо вподобайок на її сторінці"),
          L("Whether the graphics card isn't getting too hot at work", "Чи не перегрівається під час роботи відеокарта"),
          L("Whether its own tokenizer and chat template are used", "Чи взято її власний токенізатор і шаблон чату"),
          L("Whether it was trained for enough epochs by its authors", "Чи достатньо епох навчали її автори"),
        ],
        "c",
        L("Load the tokenizer by the same name as the model and build the prompt with `apply_chat_template`. Also check that it's not a base version", "Завантажуйте токенізатор за тим самим іменем, що й модель, і будуйте промпт через `apply_chat_template`. Перевірте й те, чи це не базова версія"),
      ),
      q(
        "license",
        L("What must be found out before putting a model from the Hub into a product?", "Що треба з'ясувати, перш ніж ставити модель із Hub у продукт?"),
        [
          L("Its licence, and its quality on your own examples", "Її ліцензію та якість на ваших власних прикладах"),
          L("The names of all the people who labelled the training data", "Імена всіх людей, які розмічали навчальні дані"),
          L("Whether it has the first place in at least one public rating", "Чи посідає вона перше місце бодай в одному публічному рейтингу"),
          L("Only the number of parameters and the date of publication", "Лише кількість параметрів і дату публікації"),
        ],
        "a",
        L("\"Open weights\" doesn't always mean that commercial use is allowed. And ratings say little about your letters in Ukrainian", "«Відкриті ваги» не завжди означають дозвіл на комерційне використання. А рейтинги мало кажуть про ваші листи українською"),
      ),
    ]),
  ],
};
