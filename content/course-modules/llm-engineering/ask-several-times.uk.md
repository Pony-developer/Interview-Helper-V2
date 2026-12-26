Поставте моделі те саме питання кілька разів і візьміть найчастішу відповідь. Але зупиніться, щойно результат вирішено: кожен запит коштує грошей.

- `final_answer(text)` знаходить **останній** рядок, що починається з `Answer:` (у будь-якому регістрі; зірочки довкола не важать), і повертає те, що після нього: малими літерами, без пробілів по краях, без крапки в кінці й без ком між цифрами, тож `1,200.` стає `1200`. Якщо такого рядка немає, повертає `None`;
- `ask_several(ask, question, most, least=0.5)` викликає `ask(question)` щонайбільше `most` разів. Текст без остаточної відповіді — це зроблений запит, але не голос;
- зупиніться раніше, коли лідер настільки випереджає другу відповідь, що навіть усі запити, які лишилися, не зрівняли б їх;
- `share` — це голоси переможця, поділені на кількість зроблених запитів. Якщо частка менша за `least`, `answer` дорівнює `None`: модель не певна. Без жодного голосу поверніть `Vote(None, 0.0, asked)`.

Останні рядки перевірок тисячу разів питають вигадану модель. Порівняйте: різні помилки в голосуванні зникають, а модель, яка здебільшого робить ту саму помилку, стає лише гіршою.

## Очікуваний результат

```text
42
1200
kyiv
None
Vote(answer='5', share=1.0, asked=3)
Vote(answer='5', share=0.6, asked=5)
Vote(answer=None, share=0.2, asked=5)
no answer in time: Vote(answer=None, share=0.0, asked=3)
right 60%, different wrong answer(s), up to 1: 60% are right, 1.0 requests
right 60%, different wrong answer(s), up to 9: 92% are right, 7.4 requests
right 60%, one wrong answer(s), up to 1: 60% are right, 1.0 requests
right 60%, one wrong answer(s), up to 9: 72% are right, 7.4 requests
right 40%, one wrong answer(s), up to 1: 40% are right, 1.0 requests
right 40%, one wrong answer(s), up to 9: 25% are right, 7.3 requests
```
