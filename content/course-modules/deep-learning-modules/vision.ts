import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CONV_CHECKS = py`
image = np.zeros((1, 1, 5, 6))
image[..., 3:] = 1                                             # dark on the left, light on the right
edges = conv2d(image, np.array([[[[-1.0, 0, 1]] * 3]]), np.zeros(1))
print(edges[0, 0].tolist())

rng = np.random.default_rng(0)
x, w, b = rng.normal(size=(2, 3, 9, 8)), rng.normal(size=(4, 3, 3, 3)), rng.normal(size=4)
out = conv2d(x, w, b)
print("shape:", out.shape)
theirs = sum(correlate2d(x[1, c], w[2, c], mode="valid") for c in range(3)) + b[2]
print("as in SciPy:", np.allclose(out[1, 2], theirs))
print("padding:", conv2d(x, w, b, padding=1).shape, "| stride:", conv2d(x, w, b, stride=2).shape, "| both:", conv2d(x, w, b, stride=2, padding=1).shape)
full = conv2d(x, w, b, padding=1)
print("a stride takes every second:", np.allclose(conv2d(x, w, b, stride=2, padding=1), full[:, :, ::2, ::2]))

moved = np.roll(image, 1, axis=3)
moved[..., 0] = 0
print("a shifted picture, a shifted answer:", np.allclose(conv2d(moved, np.array([[[[-1.0, 0, 1]] * 3]]), np.zeros(1))[0, 0, :, 1:], edges[0, 0, :, :-1]))

small = np.arange(20.0).reshape(1, 1, 4, 5)
print("max pool:", max_pool(small, 2)[0, 0].tolist())
print("global average:", global_average(np.stack([small[0, 0], small[0, 0] * 2])[None]).tolist())
`;

const PLAN_CHECKS = py`
lenet = [("conv", 6, 5, 1, 2), ("pool", 2), ("conv", 16, 5, 1, 0), ("pool", 2), ("flatten",), ("linear", 120), ("linear", 84), ("linear", 10)]
for layer, shape, parameters in plan(lenet, (1, 28, 28)):
    print(f"{layer[0]:8}{str(shape):14}{parameters:>7}")
print("total:", sum(parameters for *_, parameters in plan(lenet, (1, 28, 28))))
print("one linear layer 224 × 224 × 3 -> 1000:", plan([("flatten",), ("linear", 1000)], (3, 224, 224))[1][2])

print("receptive field of LeNet:", receptive_field(lenet[:4]))
print("three layers 3 × 3 see as much as one 7 × 7:", receptive_field([("conv", 8, 3, 1, 1)] * 3), receptive_field([("conv", 8, 7, 1, 3)]))
three, one = plan([("conv", 64, 3, 1, 1)] * 3, (64, 32, 32)), plan([("conv", 64, 7, 1, 3)], (64, 32, 32))
print("and need fewer parameters:", sum(p for *_, p in three), "<", one[0][2])
print("strides see farther:", receptive_field([("conv", 8, 3, 2, 1)] * 4))
for bad in ([("conv", 8, 5, 1, 0), ("pool", 8)], [("conv", 8, 3, 1, 1), ("linear", 10)]):
    try:
        plan(bad, (1, 10, 10))
    except ValueError as error:
        print("ValueError:", error)
`;

export const visionModule: ModuleDef = {
  slug: "vision",
  title: L("Networks that see", "Мережі, що бачать"),
  slides: [
    lecture("convolutions", L("Convolutions", "Згортки")),
    pyPractice({
      slug: "write-convolution",
      title: L("Practice: Write a convolution", "Практика: Напишіть згортку"),
      starter: py`import numpy as np
from scipy.signal import correlate2d

def conv2d(x, w, b, stride=1, padding=0):
    """x: (examples, channels, height, width), w: (new channels, channels, k, k), b: (new channels,).
    The kernel slides over the picture, and each place gives the sum of products plus b. padding adds zeros around."""
    # TODO
    n, _, height, width = x.shape
    k = w.shape[2]
    return np.zeros((n, len(w), (height + 2 * padding - k) // stride + 1, (width + 2 * padding - k) // stride + 1))

def max_pool(x, size):
    """The maximum in each square size × size, the squares don't overlap. An incomplete edge is thrown away."""
    # TODO
    return x

def global_average(x):
    """(examples, channels): the mean of each channel over the whole picture."""
    # TODO
    return x[:, :, 0, 0]

# ---- Checks: don't change the code below ----${CONV_CHECKS}`,
      solution: py`import numpy as np
from scipy.signal import correlate2d

def conv2d(x, w, b, stride=1, padding=0):
    """x: (examples, channels, height, width), w: (new channels, channels, k, k), b: (new channels,).
    The kernel slides over the picture, and each place gives the sum of products plus b. padding adds zeros around."""
    x = np.pad(x, ((0, 0), (0, 0), (padding, padding), (padding, padding)))
    k = w.shape[2]
    # windows: (examples, channels, new height, new width, k, k)
    windows = np.lib.stride_tricks.sliding_window_view(x, (k, k), axis=(2, 3))[:, :, ::stride, ::stride]
    return np.einsum("ncijuv,ocuv->noij", windows, w) + b[:, None, None]

def max_pool(x, size):
    """The maximum in each square size × size, the squares don't overlap. An incomplete edge is thrown away."""
    n, channels, height, width = x.shape
    rows, columns = height // size, width // size
    squares = x[:, :, : rows * size, : columns * size].reshape(n, channels, rows, size, columns, size)
    return squares.max(axis=(3, 5))

def global_average(x):
    """(examples, channels): the mean of each channel over the whole picture."""
    return x.mean(axis=(2, 3))

# ---- Checks: don't change the code below ----${CONV_CHECKS}`,
      expectedOutput: "[[0.0, 3.0, 3.0, 0.0], [0.0, 3.0, 3.0, 0.0], [0.0, 3.0, 3.0, 0.0]]\nshape: (2, 4, 7, 6)\nas in SciPy: True\npadding: (2, 4, 9, 8) | stride: (2, 4, 4, 3) | both: (2, 4, 5, 4)\na stride takes every second: True\na shifted picture, a shifted answer: True\nmax pool: [[6.0, 8.0], [16.0, 18.0]]\nglobal average: [[9.5, 19.0]]\n",
    }),
    lecture("vision-models", L("From LeNet to vision transformers", "Від LeNet до візуальних трансформерів")),
    pyPractice({
      slug: "plan-a-network",
      title: L("Practice: Plan a network on paper", "Практика: Сплануйте мережу на папері"),
      starter: py`# A layer is one of:
#   ("conv", new channels, kernel, stride, padding)     ("pool", size)     ("flatten",)     ("linear", outputs)

def plan(layers, shape):
    """[(layer, shape of its output, number of its parameters), …]. The shape of a picture is (channels, height, width),
    after flatten it's (numbers,). conv and linear have a bias.
    ValueError("layer 1: the picture is too small") if there's no room for the kernel or the pool (counting from 0),
    ValueError("layer 1: flatten first") for a linear layer after a picture."""
    # TODO
    return [(layer, shape, 0) for layer in layers]

def receptive_field(layers):
    """How many pixels in a row of the input picture influence one number after these conv and pool layers.
    Go in order: field += (kernel − 1) · step, then step *= stride. At first field = step = 1.
    For a pool both the kernel and the stride are its size."""
    # TODO
    return 1

# ---- Checks: don't change the code below ----${PLAN_CHECKS}`,
      solution: py`# A layer is one of:
#   ("conv", new channels, kernel, stride, padding)     ("pool", size)     ("flatten",)     ("linear", outputs)

def plan(layers, shape):
    """[(layer, shape of its output, number of its parameters), …]. The shape of a picture is (channels, height, width),
    after flatten it's (numbers,). conv and linear have a bias.
    ValueError("layer 1: the picture is too small") if there's no room for the kernel or the pool (counting from 0),
    ValueError("layer 1: flatten first") for a linear layer after a picture."""
    result = []
    for i, layer in enumerate(layers):
        parameters = 0
        match layer:
            case ("conv", out, kernel, stride, padding):
                channels, *sizes = shape
                parameters = out * channels * kernel**2 + out
                shape = (out, *((n + 2 * padding - kernel) // stride + 1 for n in sizes))
            case ("pool", size):
                shape = (shape[0], shape[1] // size, shape[2] // size)
            case ("flatten",):
                shape = (shape[0] * shape[1] * shape[2],)
            case ("linear", out):
                if len(shape) != 1:
                    raise ValueError(f"layer {i}: flatten first")
                parameters = shape[0] * out + out
                shape = (out,)
        if min(shape) < 1:
            raise ValueError(f"layer {i}: the picture is too small")
        result.append((layer, shape, parameters))
    return result

def receptive_field(layers):
    """How many pixels in a row of the input picture influence one number after these conv and pool layers.
    Go in order: field += (kernel − 1) · step, then step *= stride. At first field = step = 1.
    For a pool both the kernel and the stride are its size."""
    field = step = 1
    for layer in layers:
        kernel, stride = (layer[2], layer[3]) if layer[0] == "conv" else (layer[1], layer[1])
        field += (kernel - 1) * step
        step *= stride
    return field

# ---- Checks: don't change the code below ----${PLAN_CHECKS}`,
      expectedOutput: "conv    (6, 28, 28)       156\npool    (6, 14, 14)         0\nconv    (16, 10, 10)     2416\npool    (16, 5, 5)          0\nflatten (400,)              0\nlinear  (120,)          48120\nlinear  (84,)           10164\nlinear  (10,)             850\ntotal: 61706\none linear layer 224 × 224 × 3 -> 1000: 150529000\nreceptive field of LeNet: 16\nthree layers 3 × 3 see as much as one 7 × 7: 7 7\nand need fewer parameters: 110784 < 200768\nstrides see farther: 31\nValueError: layer 1: the picture is too small\nValueError: layer 1: flatten first\n",
    }),
    quiz("vision-quiz", L("Quiz: Networks that see", "Квіз: Мережі, що бачать"), [
      q(
        "why-conv",
        L("What does a convolution win by, compared with a fully connected layer?", "Чим згортка виграє в повнозв'язного шару?"),
        [
          L("It doesn't need a non-linear activation function after it", "Після неї не потрібна нелінійна функція активації"),
          L("It sees the whole picture at once, from edge to edge", "Вона бачить усю картинку відразу, від краю до краю"),
          L("The same small set of weights is used everywhere", "Той самий малий набір ваг працює всюди"),
          L("It can be trained without labelled pictures", "Її можна навчити без розмічених картинок"),
        ],
        "c",
        L("An edge is an edge in any corner of the picture. So there are thousands of times fewer weights, and a cat may be anywhere", "Край — це край у будь-якому кутку картинки. Тож ваг у тисячі разів менше, а кіт може бути де завгодно"),
      ),
      q(
        "size",
        L("A picture 32 × 32, a kernel 3 × 3, padding 1, stride 2. What's the size of the output?", "Картинка 32 × 32, ядро 3 × 3, padding 1, stride 2. Який розмір виходу?"),
        [L("32 × 32", "32 × 32"), L("16 × 16", "16 × 16"), L("15 × 15", "15 × 15"), L("30 × 30", "30 × 30")],
        "b",
        L("(32 + 2 · 1 − 3) // 2 + 1 = 16. With stride 1 and the same padding it would stay 32", "(32 + 2 · 1 − 3) // 2 + 1 = 16. Зі stride 1 і таким самим padding лишилося б 32"),
      ),
      q(
        "params-conv",
        L("How many weights (without biases) has a layer from 64 channels to 128 with a 3 × 3 kernel?", "Скільки ваг (без зсувів) у шару з 64 каналів у 128 із ядром 3 × 3?"),
        [L("1152", "1152"), L("8192", "8192"), L("24 576", "24 576"), L("73 728", "73 728")],
        "d",
        L("64 · 128 · 9: each of the new channels looks at all the old ones. The size of the picture isn't in the formula", "64 · 128 · 9: кожен новий канал дивиться на всі старі. Розміру картинки у формулі немає"),
      ),
      q(
        "resnet",
        L("What do residual connections `x + f(x)` give?", "Що дають залишкові з'єднання `x + f(x)`?"),
        [
          L("The gradient gets through a hundred layers", "Градієнт проходить крізь сотню шарів"),
          L("The network needs half as many weights in each of the layers", "Мережі потрібно вдвічі менше ваг у кожному із шарів"),
          L("The output is always between 0 and 1, like a probability", "Вихід завжди між 0 та 1, як імовірність"),
          L("The layers may be computed in any order", "Шари можна обчислювати в будь-якому порядку"),
        ],
        "a",
        L("The derivative has a term 1 that doesn't fade, and an unneeded layer can simply give zero. Transformers use the same trick", "У похідній є доданок 1, який не згасає, а непотрібний шар може просто давати нуль. Той самий прийом у трансформерах"),
      ),
      q(
        "small-data",
        L("You have 800 photos of defects. How do you build a classifier?", "У вас 800 фото дефектів. Як зробити класифікатор?"),
        [
          L("Train a ResNet from random weights for a thousand epochs", "Навчити ResNet із випадкових ваг за тисячу епох"),
          L("Take a pretrained network and replace its last layer", "Узяти попередньо навчену мережу й замінити останній шар"),
          L("Give up until there are at least a million photos of them", "Відкласти, доки не буде щонайменше мільйона фото"),
          L("Turn the photos into a table and train a boosting on pixels", "Перетворити фото на таблицю й навчити бустинг на пікселях"),
        ],
        "b",
        L("Edges, textures and shapes are already learned on millions of pictures. If the result isn't enough, unfreeze the upper layers with a small rate", "Краї, текстури й форми вже вивчено на мільйонах картинок. Якщо результату бракує, розморозьте верхні шари з малим темпом"),
      ),
      q(
        "vit",
        L("How does a vision transformer read a picture?", "Як візуальний трансформер читає картинку?"),
        [
          L("Pixel by pixel, from left to right, as if it was a text", "Піксель за пікселем, зліва направо, ніби текст"),
          L("Only by the text description that people wrote for it", "Лише за текстовим описом, який для неї написали люди"),
          L("With the same convolutions, only much larger ones", "Тими самими згортками, лише набагато більшими"),
          L("As a sequence of square patches", "Як послідовність квадратних шматків"),
        ],
        "d",
        L("Each patch, 16 × 16 for example, becomes a vector, like a token. Then it's an ordinary transformer, which is why models that read both text and pictures are possible", "Кожен шматок, наприклад 16 × 16, стає вектором, як токен. Далі звичайний трансформер, тому й можливі моделі, що читають і текст, і картинки"),
      ),
    ]),
  ],
};
