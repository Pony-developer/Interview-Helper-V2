Версія 1.0 живе в гілці `release/1.0`. Тим часом `main` отримала три коміти: `Add coupons`, `Fix rounding in totals` і `Add wishlist`. Клієнтам на 1.0 потрібне **лише виправлення округлення**: без купонів і списку бажань.

1. Перейдіть на `release/1.0`.
2. Знайдіть виправлення (`git log --oneline main`).
3. Застосуйте до `release/1.0` лише цей коміт.

**Мета:** `release/1.0` має `Add totals`, а потім коміт `Fix rounding in totals`, що змінює лише `totals.py` (на `total = round(sum, 2)`); `main` не змінено; HEAD на `release/1.0`; у гілці релізу немає `coupons.py` і `wishlist.py`.

Залиште оригінальне повідомлення коміту (для цього завдання не додавайте `-x`).
