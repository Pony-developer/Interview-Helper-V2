A picture for a computer is a table of numbers: height × width × 3 colours. In PyTorch the channels go first: `(batch, channels, height, width)`.

## Why not an ordinary layer

A photo of 224 × 224 × 3 has 150 528 numbers. A fully connected layer with 1000 neurons would need 150 million weights, and that's just the first one. Besides, it treats each pixel as a separate feature: a cat in the left corner and the same cat in the right one are quite different inputs for it.

Two ideas help:

- **look locally**: to notice an edge or a corner, a small piece is enough;
- **share the weights**: an edge looks the same everywhere, so one detector is enough for the whole picture.

## How a convolution works

A small table of weights, a **kernel**, slides over the picture. At each place the numbers are multiplied and summed up:

```python
import numpy as np

image = np.array([[0, 0, 0, 9, 9, 9]] * 4)                # dark on the left, light on the right
kernel = np.array([[-1, 0, 1]] * 3)                       # "right minus left"
result = np.array([[(image[i:i+3, j:j+3] * kernel).sum() for j in range(4)] for i in range(2)])
print(result)
```

```text
[[ 0 27 27  0]
 [ 0 27 27  0]]
```

The answer is large where there's a vertical edge, and zero where the picture is even. This kernel was made by a person; in a network **the numbers in kernels are learned**, like all other weights. On the first layer edges and spots of colour turn out by themselves.

## Channels

One kernel looks for one thing. A layer has dozens of them, and each gives its own map, a **channel** of the output. A kernel of the next layer looks at **all** the channels at once, so the shape of its weights is `(new channels, old channels, k, k)`:

```python
def weights(old, new, k):
    return new * old * k * k + new

print("3 -> 64, kernel 3 × 3:", weights(3, 64, 3))
print("64 -> 128, kernel 3 × 3:", weights(64, 128, 3))
print("a fully connected layer on a photo:", 224 * 224 * 3 * 1000 + 1000)
```

```text
3 -> 64, kernel 3 × 3: 1792
64 -> 128, kernel 3 × 3: 73856
a fully connected layer on a photo: 150529000
```

```python
nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)
```

## The size of the output

- **padding** adds zeros around, so that the edges aren't lost. With a 3 × 3 kernel and a padding of 1 the size doesn't change.
- **stride** is the step of the kernel. With a stride of 2 the picture becomes half as large.

```text
new size = (size + 2 · padding − kernel) // stride + 1
```

**Pooling** also makes the picture smaller: from each square 2 × 2 it takes the maximum. It has no weights. Now it's often replaced by a convolution with a stride of 2.

## What a deep layer sees

One number after a 3 × 3 layer depends on 3 pixels in a row. After the second such layer it's 5, after the third 7. This is the **receptive field**. With each reduction of the picture it grows faster, so the deep layers see a whole face, though each kernel is tiny.

This makes a hierarchy: edges → corners and textures → an eye, a wheel → a face, a car. The picture becomes smaller, and the channels more numerous: from "where exactly" to "what is it".

Three layers of 3 × 3 see as much as one of 7 × 7, but have fewer weights and three activations instead of one. That's why small kernels are almost everywhere.

## Not only pictures

A convolution suits everything where neighbours are connected: sound and signals (`Conv1d` over time), video (`Conv3d`), a spectrogram as a picture. It's fast, works on small devices and needs less data than a transformer.
