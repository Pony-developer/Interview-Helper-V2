Напишіть гребеневу регресію (ridge) і порівняйте її з тією, що у scikit-learn.

Клас `MyRidge`:

- `fit(X, y)` запам'ятовує середнє та стандартне відхилення кожного навчального стовпця (`np.std` без поправок), середнє `y` як `base` і `weights`. Стандартизуйте ознаки, `Z = (X − mean) / scale`, і розв'яжіть систему `(ZᵀZ + αI) · w = Zᵀ(y − base)`. Поверніть `self`;
- `predict(X)` стандартизує **запам'ятованими** числами, множить на ваги й додає `base`.

Функція `errors(X_train, y_train, X_test, y_test, alphas)` повертає словник із кожного `alpha` в RMSE на тесті, округлений до 2 знаків.

Ознак 20, корисних із них лише 3, а прикладів 30, тож звичайна регресія (`alpha=0`) має всі шанси перенавчитися. Перевірки показують, як довжина ваг зменшується з `alpha` і де помилка найменша.

## Очікуваний результат

```text
alpha    0.1: length of the weights 4.17, same as scikit-learn: True
alpha     10: length of the weights 2.72, same as scikit-learn: True
alpha   1000: length of the weights 0.13, same as scikit-learn: True
with a huge alpha the answer is the mean: True
{0: 2.68, 1: 2.44, 10: 2.33, 100: 3.05, 1000: 3.5}
best: 10
another scale of a column changes nothing: True
```
