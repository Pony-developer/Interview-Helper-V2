Де запустити контейнер в AWS? Звичних відповідей три.

| | ECS на Fargate | EKS | Lambda (образ контейнера) |
| --- | --- | --- | --- |
| Що це | власний оркестратор AWS, без серверів | Kubernetes | функція |
| Доглядаєте за | нічим, крім застосунку | вузлами, оновленнями, доповненнями | нічим |
| Вартість входу | 0 | плата за control plane + вузли | 0 |
| Кому підходить | більшості застосунків | багато команд, досвід із K8s | рідкісні події |

## Словник ECS

```text
 Cluster
  └─ Service "shop-api"           ← тримати 3 копії за ALB           (≈ Deployment)
       └─ Task                    ← одна запущена копія              (≈ Pod)
            └─ Task definition    ← що запускати: образ, CPU, змінні
```

| Kubernetes | ECS |
| --- | --- |
| Pod | Task |
| Deployment | Service |
| Шаблон пода | Task definition |
| Secret | посилання на Secrets Manager |
| Service account | **Task role** |
| HPA | Service Auto Scaling |

## Дві ролі, які завжди плутають

- **Execution role**: для *самого* ECS: завантажити образ з ECR, писати логи, дістати секрети **до** старту.
- **Task role**: для *вашого коду*: читати з S3, писати в SQS.

«Контейнер не дістається S3: AccessDenied» → task role. «Task не стартує: не може завантажити образ» → execution role (або з приватної підмережі немає шляху до ECR).

## Мережа

```text
 інтернет ─► ALB (публічні підмережі) ─► Tasks (приватні) ─► RDS (приватна)
                                             │
                                             └─► NAT gateway ─► інтернет
```

- Режим `awsvpc`: кожен task має власний IP і security group.
- Група бази дозволяє порт 5432 **лише від групи tasks**.
- NAT gateway бере гроші за гігабайти. Образи й трафік S3 краще пускати через **VPC endpoints**: дешевше й не через інтернет.

## Розгортання

1. CI збирає образ і завантажує в **ECR**.
2. Реєструє нову ревізію task definition із новим тегом.
3. `aws ecs update-service`; ECS запускає нові tasks, чекає перевірки здоров'я від ALB, зупиняє старі.
4. **Circuit breaker**: якщо нові tasks постійно падають, ECS відкочується сам. Увімкніть, типово він вимкнений.

```json
"deploymentConfiguration": {
  "deploymentCircuitBreaker": { "enable": true, "rollback": true },
  "minimumHealthyPercent": 100,
  "maximumPercent": 200
}
```

## «Task постійно перезапускається»

1. `aws ecs describe-tasks` → поле `stoppedReason`.
2. `CannotPullContainerError` → execution role, мережа, тег.
3. `OutOfMemoryError` / код 137 → більше пам'яті.
4. `failed ELB health checks` → шлях, порт, довший `healthCheckGracePeriodSeconds`.
5. CloudWatch Logs: що сказав застосунок?
