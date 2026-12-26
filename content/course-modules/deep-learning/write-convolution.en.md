Write the three operations out of which convolutional networks are built.

- `conv2d(x, w, b, stride, padding)`: `x` has the shape `(examples, channels, height, width)`, the kernels `w` have `(new channels, channels, k, k)`. Add `padding` zeros around the picture, slide each kernel with the step `stride`, at each place sum up the products over all the channels and add `b` of this kernel;
- `max_pool(x, size)`: the maximum in each square `size × size`, without overlapping. If the side isn't divisible, the rest is thrown away;
- `global_average(x)`: the mean of each channel, `(examples, channels)`. This is what stands before the last layer in modern networks.

You may begin with ordinary loops over rows and columns. A faster way is `np.lib.stride_tricks.sliding_window_view`, which gives all the windows at once, and `np.einsum`.

By the way, what's called a convolution in deep learning is a cross-correlation for mathematicians: the kernel isn't turned over.

## Expected output

```text
[[0.0, 3.0, 3.0, 0.0], [0.0, 3.0, 3.0, 0.0], [0.0, 3.0, 3.0, 0.0]]
shape: (2, 4, 7, 6)
as in SciPy: True
padding: (2, 4, 9, 8) | stride: (2, 4, 4, 3) | both: (2, 4, 5, 4)
a stride takes every second: True
a shifted picture, a shifted answer: True
max pool: [[6.0, 8.0], [16.0, 18.0]]
global average: [[9.5, 19.0]]
```
