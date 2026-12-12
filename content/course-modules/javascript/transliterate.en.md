Addresses of pages are better in Latin letters. Write `transliterate(text)` by the official Ukrainian rules (2010) and `slug(title)`.

| Letters | Latin |
| --- | --- |
| а б в г ґ д е | a b v h g d e |
| ж з и і к л м н о п | zh z y i k l m n o p |
| р с т у ф х ц ч ш щ | r s t u f kh ts ch sh shch |
| є ї й ю я | ie i i iu ia, but at the start of a word ye yi y yu ya |
| ь, ' | dropped |

Also: `зг` → `zgh`. Keep the case of the first letter. `slug` turns the title into lower-case Latin words joined by `-`.

## Expected output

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
