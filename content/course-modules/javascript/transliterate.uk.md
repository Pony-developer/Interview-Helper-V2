Адреси сторінок краще писати латиницею. Напишіть `transliterate(text)` за офіційними українськими правилами (2010) і `slug(title)`.

| Літери | Латиниця |
| --- | --- |
| а б в г ґ д е | a b v h g d e |
| ж з и і к л м н о п | zh z y i k l m n o p |
| р с т у ф х ц ч ш щ | r s t u f kh ts ch sh shch |
| є ї й ю я | ie i i iu ia, але на початку слова ye yi y yu ya |
| ь, ' | пропускаються |

Також `зг` → `zgh`. Зберігайте регістр першої літери. `slug` перетворює заголовок на латинські слова малими літерами через `-`.

## Очікуваний вивід

```text
Згорани -> Zghorany
Юрій -> Yurii
Їжакевич -> Yizhakevych
Яготин -> Yahotyn
Щастя -> Shchastia
Мар'яна -> Mariana
Розгон -> Rozghon
Знам'янка -> Znamianka
Біла Церква -> Bila Tserkva
yak-vyvchyty-javascript-za-30-dniv
```
