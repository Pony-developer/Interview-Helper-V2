Перетворіть припущення про сервіс на числа, які ви написали б на дошці. Напишіть `estimate(s)`, яка повертає масив рядків.

- У добі `86_400` секунд. **QPS читання** = `dailyActiveUsers × readsPerUserPerDay / 86400`, **QPS запису** — так само з `writesPerUserPerDay`; обидва округліть **вгору** (`Math.ceil`). Пік — це середнє × `peakFactor`.
- **Співвідношення читань і записів**: читань за день ÷ записів за день, округлене (`Math.round`), у вигляді `N:1`.
- Один запис зберігає `avgObjectKB × 1000 + metadataBytes` байтів. **Нових даних за день** = записів за день × це значення.
- **Сховище** = нових даних за день × 365 × `retentionYears` × `replicas`.
- **Піковий вихідний трафік** = піковий QPS читання × `avgObjectKB × 1000` байтів за секунду.
- Розміри виводьте в десяткових одиницях: діліть на 1000, доки значення не менше 1000 (до `PB`), і показуйте один знак після крапки, наприклад `12.0 TB`. Одиниці: `B`, `KB`, `MB`, `GB`, `TB`, `PB`.

Рядки по порядку:

```
Service: <name>
Read QPS: <avg> avg, <peak> peak
Write QPS: <avg> avg, <peak> peak
Read/write ratio: <N>:1
New data per day: <size>
Storage for <years> years x<replicas>: <size>
Peak egress: <size>/s
```

## Очікуваний вивід

```text
Service: photo-sharing
Read QPS: 11575 avg, 34725 peak
Write QPS: 463 avg, 1389 peak
Read/write ratio: 25:1
New data per day: 12.0 TB
Storage for 5 years x3: 65.8 PB
Peak egress: 10.4 GB/s
```
