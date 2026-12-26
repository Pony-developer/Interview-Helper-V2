Write two kinds of memory and see why one is shorter than the other.

- `rnn(x, W, U, b, h)`: at each step `h = tanh(x_t @ W + h @ U + b)`. Return the states after every step, a table `(steps, size)`;
- `influence(states, U)`: a matrix that shows how the last state would change if the state before the first step were changed a little. For one step it's `U * (1 − h²)`, where `h` is the **new** state (the derivative of tanh); for several steps the matrices are multiplied in the order of the steps. The checks compare it with a numeric derivative;
- `lstm_step(x, h, c, W, b)`: join `x` and `h`, multiply by `W`, add `b` and cut into four equal parts: forget, input, output, candidate. Then

```text
c = σ(forget) · c + σ(input) · tanh(candidate)
h = σ(output) · tanh(c)
```

- `last_states(states, lengths)`: the texts in a batch were filled up on the right, so the last state is read not from the end of the table but after the last real word of each.

## Expected output

```text
states: (6, 4) | the first one: True
it can go on from the middle: True
the order of words matters: True
influence of the start on the end: (4, 4) True
fades with the length: ['2e+00', '2e-01', '3e-05']
memory after 100 steps: [5.0, -3.0] | state: (2,)
one cell was rewritten, the other kept: [0.762, -3.0]
last real states: [[3.0, 4.0, 5.0], [21.0, 22.0, 23.0]]
```
