Напишіть запобіжник і драбину відповідей, які не дають одному сервісу, що впав, зіпсувати все.

`Breaker(clock, failures=3, pause=30)`: `clock()` повертає час у секундах. Стани лежать у `self.state`: `closed`, `open`, `half-open`.

`breaker.call(function)`:

- **closed**: викличте функцію. Успіх очищує лічильник невдач **поспіль**. Невдача збільшує його, і на `failures` запобіжник стає `open`. Виняток функції йде далі;
- **open**: якщо від відкриття минуло менш як `pause` секунд, киньте `Open`, не викликаючи функції. Інакше перейдіть у `half-open`;
- **half-open**: викличте функцію один раз. Успіх закриває його (лічильник очищено), невдача знову відкриває, і пауза рахується заново.

Виняток `BadRequest` — провина того, хто питає, а не сервісу: він іде далі, але невдачею не рахується й лічильника не очищує. У `half-open` така відповідь означає, що сервіс живий, тож запобіжник закривається.

`Ladder(steps, clock, total)`: `steps` — список `Step(name, function, breaker, need)`, де `need` — скільки секунд ця сходинка може забрати в найгіршому разі, а `breaker` може бути `None`.

`ladder.ask(question)` повертає `Reply(text, step, tried)`:

- ідіть сходинками по черзі. Якщо вже витрачений час плюс `need` більші за `total`, пропустіть сходинку: у `tried` потрапляє `model: no time`;
- відкритий запобіжник дає `model: open`;
- будь-який інший виняток дає `model: ` і назву його класу, наприклад `spare: TimeoutError`;
- `BadRequest` не передається наступній сходинці (це не допоможе): киньте його далі;
- перша вдала дає відповідь. `step` — її назва, а `tried` — список попередніх невдач;
- не впорався ніхто: `Reply(SORRY, None, tried)`.

`ladder.share()` повертає словник: назва сходинки → частка відповідей, які вона дала, 2 знаки, у порядку сходинок, лише ті, що дали хоча б одну. Відповіді `SORRY` рахуються під назвою `nobody` наприкінці.

## Очікуваний результат

```text
--- the breaker
t=0   TimeoutError         closed, calls: 1
t=0   TimeoutError         closed, calls: 2
t=0   model: 40 minutes    closed, calls: 3
t=0   TimeoutError         closed, calls: 4
t=0   TimeoutError         closed, calls: 5
t=0   BadRequest           closed, calls: 6
t=0   TimeoutError         open, calls: 7
t=0   Open                 open, calls: 7
t=29  Open                 open, calls: 7
t=30  model: 40 minutes    closed, calls: 8
t=30  TimeoutError         closed, calls: 9
t=60  model: 40 minutes    closed, calls: 10
t=60  BadRequest           closed, calls: 11
['TimeoutError', 'TimeoutError', 'Open'] BadRequest closed model: 40 minutes
--- the ladder
Reply(text='model: 40 minutes', step='model', tried=[])
Reply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])
Reply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])
Reply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: open'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: open'])
asked: [4, 6] {'model': 0.11, 'spare': 0.33, 'rule': 0.56}
no time: Reply(text='usually 40-60 minutes', step='rule', tried=['model: TimeoutError', 'spare: no time'])
a wrong request: BadRequest | the spare one was asked: 0
nobody: Reply(text="The assistant isn't available. Call us or write.", step=None, tried=['model: TimeoutError', 'spare: TimeoutError']) {'nobody': 1.0}
```
