**Фінальне випробування.** Ви єдиний DevOps-інженер стартапу. Підготуйте його сервіс `orders` до продакшну: усе в одному файлі маніфестів.

1. **Deployment `orders`**: образ `ghcr.io/acme/orders:2.0.0` (контейнер `app`, порт `8080`), мітка `app: orders`.
2. **Без простою**: поступове оновлення з `maxUnavailable: 0`.
3. **Здоров'я**: `livenessProbe` на `/healthz` і `readinessProbe` на `/ready`, порт `8080`.
4. **Ресурси**: requests для CPU та пам'яті, ліміт пам'яті.
5. **Безпека**: `runAsNonRoot: true` і `allowPrivilegeEscalation: false`; без привілейованого режиму.
6. **Конфігурація**: усі змінні беруться з ConfigMap `orders-config` (створіть його з `LOG_LEVEL: info`); `DB_PASSWORD` — із Secret `orders-db`, ключ `password` (він уже є).
7. **Service `orders`**: порт `80` → `8080`.
8. **PodDisruptionBudget `orders`**: доступні щонайменше 2 поди.
9. **HPA `orders`**: від 3 до 10 подів, CPU 70 %. Подумайте, хто тепер керує кількістю подів і чи має Deployment і далі задавати `replicas`.
