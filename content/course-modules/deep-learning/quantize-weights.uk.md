Стисніть ваги так, як це роблять для мовних моделей: цілі числа на 8 чи 4 біти плюс масштаб.

- `quantize(w, bits, per_row)`: `limit = 2^(bits − 1) − 1` (127 для 8 бітів, 7 для 4). Масштаб — `max|w| / limit`, у кожного рядка свій або один на всю матрицю з `per_row=False`; лишіть у ньому дві осі. Коди — `round(w / scale)` типу `np.int8`. Якщо рядок складається з нулів, хай масштаб буде 1, щоб не ділити на нуль;
- `restore(codes, scale)`: назад у дійсні числа;
- `relative_error(w, restored)`: довжина різниці, поділена на довжину `w`;
- `quantize_groups(w, bits, size)`: поріжте рядки на групи по `size` чисел і квантуйте кожну з власним масштабом. `restore_groups(codes, scale, shape)` складає матрицю знову;
- `weights_gb(parameters, bits, group)`: пам'ять ваг у ГБ. Із групами кожна додатково має масштаб на 16 бітів;
- `best_bits(parameters, memory_gb)`: найточніший варіант із 16, 8 та 4 бітів (4 — із групами по 32), який займає щонайбільше 80% пам'яті. Якщо не вміщується жоден — `None`.

Посередині перевірок один стовпець отримує викиди, як буває у справжніх моделях. Подивіться, що стається з іншими вагами рядка зі спільним масштабом і як допомагають групи.

## Очікуваний результат

```text
[[64, -127, 32, 0], [32, 64, -127, 95]] int8 (2, 1)
one scale for all: [[64, -127, 32, 0], [1, 3, -5, 4]]
4 bits: [[4, -7, 2, 0], [2, 4, -7, 5]]
the error is at most half a step: True
zero stays zero: True | an empty row doesn't break it: True
errors: ['0.007', '0.136', '0.843']
outliers spoil a whole row: 0.84
in groups of 32 only their neighbours: 0.23 (256, 512)
7 billion in 16 bits: 14.0 GB
7 billion in  8 bits: 7.0 GB
7 billion in  4 bits: 3.9 GB
what fits: [16, 8, 4, None]
```
