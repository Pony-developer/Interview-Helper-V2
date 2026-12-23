Той самий образ має працювати і в тесті, і в продакшні, тож налаштування приходять ззовні. У Kubernetes для цього є два об'єкти: **ConfigMap** для звичайних налаштувань і **Secret** для чутливих.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: shop-config
data:
  LOG_LEVEL: info
  FEATURE_CART: "true"      # значення — рядки: беріть true й числа в лапки
---
apiVersion: v1
kind: Secret
metadata:
  name: shop-secrets
type: Opaque
stringData:                 # звичайний текст; зберігається як base64
  DB_PASSWORD: change-me
```

## Два шляхи в контейнер

**Як змінні середовища:**

```yaml
containers:
  - name: api
    envFrom:
      - configMapRef:
          name: shop-config       # кожен ключ стає змінною
    env:
      - name: DB_PASSWORD
        valueFrom:
          secretKeyRef:
            name: shop-secrets
            key: DB_PASSWORD
```

**Як файли:**

```yaml
spec:
  containers:
    - name: shop
      image: shop:1.4.2
      volumeMounts:
        - name: config
          mountPath: /etc/shop
          readOnly: true
  volumes:
    - name: config
      configMap:
        name: shop-config
```

| | Змінні | Файли |
| --- | --- | --- |
| Оновлення під час роботи | ні, потрібен перезапуск | так, приблизно за хвилину |
| Для чого | кілька простих значень | цілі файли конфігурації, сертифікати |
| Ризик для секретів | потрапляють у логи й дампи | менший |

Тож якщо ви змінили ConfigMap, підключений через змінні, виконайте ще й `kubectl rollout restart`. Helm і Kustomize розв'язують це, додаючи хеш конфігурації в шаблон пода або в ім'я.

## Secret не зашифровано

Base64 — це кодування, а не шифрування: розкодувати може будь-хто.

```bash
kubectl get secret shop-secrets -o jsonpath='{.data.DB_PASSWORD}' | base64 -d
```

Як захистити секрети насправді:

1. **RBAC**: читати Secret можуть лише одиниці людей і сервісних акаунтів.
2. **Шифрування etcd** на диску.
3. **Ніколи не комітьте Secret у Git.** Використовуйте Sealed Secrets чи SOPS (зашифровані в Git) або External Secrets Operator, який копіює значення з Vault, AWS Secrets Manager чи Azure Key Vault.
