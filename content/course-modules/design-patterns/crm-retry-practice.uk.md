Напишіть **політику повторів** для клієнта, що створює записи в Dataverse, як описано в лекції.

Програма імітує сервіс: `ScriptedCreate` іде за сценарієм результатів (`ok`, `throttled 5`, `timeout`, `invalid`) і друкує кожен виклик. `FakeDelay` друкує кожне очікування й підсумовує його замість справжнього сну, тож програма виконується миттєво. Не змінюйте їх і `Main`.

Реалізуйте **`RetryPolicy.Execute<T>(operation)`**:

- виконайте `operation()` і поверніть результат;
- на **`ThrottledException`**: зачекайте рівно `e.RetryAfter` (таймінг від самого сервера), потім спробуйте знову;
- на **`TransientException`**: зачекайте **2^(n−1) секунд**, де *n* — номер спроби, що щойно не вдалася (1 с після першої, 2 с після другої, 4 с після третьої), потім спробуйте знову;
- зробіть щонайбільше **`maxAttempts`** спроб загалом; якщо остання не вдалася, нехай її виняток дійде до того, хто викликав, без змін і без очікування;
- **будь-який інший виняток** (бізнес-помилка) одразу йде до того, хто викликав, без повтору.

Для очікувань викликайте `delay.Wait(...)`; ніколи `Thread.Sleep`.

Очікуваний вивід (політику створено з `maxAttempts = 4`):

```text
Works the first time:
  call 1: ok
  result: account created (waited 0s)
Throttled once:
  call 1: throttled 5
  wait 5s
  call 2: ok
  result: account created (waited 5s)
Two timeouts:
  call 1: timeout
  wait 1s
  call 2: timeout
  wait 2s
  call 3: ok
  result: account created (waited 3s)
Throttled, then a timeout:
  call 1: throttled 20
  wait 20s
  call 2: timeout
  wait 2s
  call 3: ok
  result: account created (waited 22s)
The service is down:
  call 1: timeout
  wait 1s
  call 2: timeout
  wait 2s
  call 3: timeout
  wait 4s
  call 4: timeout
  failed: TransientException: The request timed out (waited 7s)
A business error:
  call 1: invalid
  failed: InvalidOperationException: Account name is required (waited 0s)
```

У «Throttled, then a timeout» тайм-аут стається на **другій** спробі, тож затримка 2 с, а не 1 с. У «The service is down» п'ятий крок сценарію (`ok`) так і не настає: чотири спроби — межа, і після останньої немає безглуздого очікування.

Саме завдяки `IDelay` це взагалі можна протестувати: політика отримує свій «годинник» ззовні (впровадження залежностей), тож тест бачить кожне очікування, не витрачаючи 30 справжніх секунд.

Підказка: цикл `for (int attempt = 1; ; attempt++)` з `try { return operation(); }` і двома блоками `catch`. **Фільтр винятків** `catch (ThrottledException e) when (attempt < maxAttempts)` пропускає останній збій далі недоторканим.
