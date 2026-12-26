Агенція подій отримує листи. Побудуйте робочий процес, який їх сортує, веде кожен своїм ланцюжком із воротами й передає людині все, чого не може зробити сам.

`model(step, text)` повертає рядок: крок `classify` дає вид листа, а решта — текст. Іноді вона помиляється.

`Office.ask(step, text)` викликає модель і рахує запити в `self.calls`. Усі запити йдуть через нього.

`Office.classify(letter)` повертає вид. Візьміть відповідь без пробілів і крапок на краях, малими літерами. Якщо такого виду в `ROUTES` немає, спитайте ще раз із додатком `\n\nAnswer with one word: booking, complaint, invoice` (види за абеткою). Якщо й це не допомогло, поверніть `None`.

`Office.step(name, gate, text)` виконує один крок і повертає пару `(output, problem)`. `gate(output)` повертає `None`, якщо все гаразд, або текст проблеми. Якщо проблема є, повторіть крок один раз із входом `text + "\n\nFix this: " + problem`. Якщо й друга спроба погана, поверніть її разом з її проблемою.

`Office.handle(letter)` повертає `Result`:

- вид невідомий: `Result("human", None, letter, "unknown kind")`;
- інакше пройдіть кроки маршруту: вихід одного — це вхід наступного;
- ворота не пройдено: зупиніться, не виконуйте наступних кроків і поверніть `Result("human", kind, text, "draft: no amount")`, де `text` — останній текст, який **пройшов** свої ворота (або сам лист), щоб людині було з чого почати;
- вид є в `ALWAYS_HUMAN`: виконайте кроки, але статус однаково `human`, з причиною `always checked`;
- інакше `Result("done", kind, output, "")`.

## Очікуваний результат

```text
Result(status='done', kind='invoice', text="We'll pay 4000 UAH on Friday. Thank you!", reason='')
    4 requests: classify > facts > draft > polish
Result(status='done', kind='booking', text='The hall is free on 2027-05-07.', reason='')
    4 requests: classify > facts > facts > draft
the correction: 'We need a hall on 7 May 2027\n\nFix this: no date'
the draft was written from: 'a hall, 2027-05-07'
Result(status='human', kind='invoice', text='lights, 4000 UAH', reason='draft: no amount')
    4 requests: classify > facts > draft > draft
Result(status='human', kind='complaint', text='The band was two hours late; the client is angry.', reason='always checked')
    2 requests: classify > summary
Result(status='human', kind=None, text="Congratulations, you've won a yacht!", reason='unknown kind')
    2 requests: classify > classify
the second question: "Congratulations, you've won a yacht!\n\nAnswer with one word: booking, complaint, invoice"
Result(status='human', kind='booking', text='When do you open?', reason='facts: no date')
    4 requests: classify > classify > facts > facts
```
