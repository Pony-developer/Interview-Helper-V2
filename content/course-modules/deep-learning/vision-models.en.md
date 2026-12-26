A typical convolutional network: several times "convolution, normalization, activation, reduce the picture", then the mean of each channel and one linear layer.

```python
model = nn.Sequential(
    nn.Conv2d(3, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),     # 32 × 112 × 112
    nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(), nn.MaxPool2d(2),    # 64 × 56 × 56
    nn.AdaptiveAvgPool2d(1), nn.Flatten(),                                              # 64 numbers
    nn.Linear(64, 10),
)
```

## A short history in ideas

- **LeNet** (1998): read digits on cheques. The scheme has hardly changed since.
- **AlexNet** (2012): the same, but larger, with ReLU and dropout, on graphics cards. It won the ImageNet competition with a huge lead, and the deep learning boom began.
- **VGG** (2014): only 3 × 3 kernels, but many layers.
- **ResNet** (2015): residual connections, over a hundred layers.
- **Vision Transformer** (2020): without convolutions at all.

## Residual connections

It was noticed that a network of 56 layers was **worse than one of 20 even in training**. So it wasn't overfitting: deep networks were simply not being trained, the gradient faded on the way. The solution is one plus sign: a block learns not the whole answer but a **correction** to its input.

```python
import numpy as np

def gradient_at_the_start(layers, residual):
    rng = np.random.default_rng(0)
    weights = [rng.normal(0, 0.05, (64, 64)) for _ in range(layers)]
    h, on = rng.normal(size=64), []
    for W in weights:
        z = h @ W
        on.append(z > 0)
        h = np.maximum(0, z) + (h if residual else 0)
    g = np.ones(64)
    for W, mask in zip(reversed(weights), reversed(on)):
        g = (g * mask) @ W.T + (g if residual else 0)
    return np.linalg.norm(g)

for layers in (5, 20, 50):
    print(f"{layers:2} layers: without {gradient_at_the_start(layers, False):.0e}, with {gradient_at_the_start(layers, True):.0e}")
```

```text
 5 layers: without 3e-02, with 2e+01
20 layers: without 2e-10, with 2e+02
50 layers: without 6e-27, with 2e+04
```

The gradient of a sum goes both ways, and along the path `x` it isn't multiplied by anything. (With many layers it even grows, so normalization is put next to the residual connections.) Without this trick there would be no GPT: every block of a transformer has two such connections.

## Take a ready one

Hardly anyone trains a network for pictures from scratch. The first layers find edges and textures, and those are useful for any photos. So:

```python
from torchvision import models

weights = models.ResNet18_Weights.DEFAULT
model = models.resnet18(weights=weights)
for p in model.parameters():
    p.requires_grad = False                        # freeze what has been learned
model.fc = nn.Linear(model.fc.in_features, 5)      # our 5 classes, only this layer learns
preprocess = weights.transforms()                  # the same preparation as in its training
```

With several hundred photos this gives a decent result in minutes. If it isn't enough, unfreeze the upper layers and continue with a rate ten times smaller. And be sure to prepare the pictures in the same way as for the original training: the size, the scale, the order of the colours.

## What else can be done with a picture

| Task | Answer | Examples |
| --- | --- | --- |
| classification | what it is | ResNet, ConvNeXt, ViT |
| detection | frames around objects | YOLO, DETR |
| segmentation | a class for each pixel | U-Net, SAM |
| search by similarity | a vector | CLIP, DINO |
| description, questions | text | multimodal language models |
| generation | a picture | diffusion models |

## Transformers in vision

A **ViT** cuts a picture into patches of 16 × 16, turns each into a vector and then works with them like with words. It has no built-in "look at the neighbours", so with little data it's weaker than a convolutional network, and with a lot of data stronger.

**CLIP** was trained on pairs "picture — caption" so that the vectors of a matching pair are close. So a picture can be searched for by words, and classified without training: which caption is closer, "a photo of a cat" or "a photo of a dog"?

And multimodal models put the vectors of patches next to the vectors of words in one sequence. For an AI engineer this is often the first thing to try: ask such a model about the photo. If there are millions of photos or the answer is needed in milliseconds, use it for labelling and train a small network on the labels.
