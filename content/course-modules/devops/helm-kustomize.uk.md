Десять сервісів у трьох середовищах — це сотні майже однакових YAML-файлів. Позбутися копій допомагають два інструменти.

## Helm: менеджер пакетів

**Chart** — це пакет шаблонів із типовими значеннями. Встановлений chart називають **release**.

```text
shop/
  Chart.yaml            назва й версія
  values.yaml           типові значення
  templates/
    deployment.yaml     YAML із підстановками
```

```yaml
# templates/deployment.yaml
spec:
  replicas: {{ .Values.replicas }}
  template:
    spec:
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
```

```bash
helm upgrade --install shop ./shop -n prod \
  -f values-prod.yaml --set image.tag=1.5.0 --atomic
helm history shop -n prod
helm rollback shop 3 -n prod
helm template ./shop -f values-prod.yaml     # лише показати YAML
```

- `upgrade --install` встановлює або оновлює: одна команда для CI.
- `--atomic` сам відкочує невдале оновлення.

Готові програми встановлюють так само: `helm install prometheus prometheus-community/prometheus`.

## Kustomize: без шаблонів, лише латки

Вбудований у kubectl (`kubectl apply -k`). Є **base** зі звичайним YAML, а **overlay** кожного середовища його змінює.

```yaml
# overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: prod
resources:
  - ../../base
images:
  - name: ghcr.io/acme/shop-api
    newTag: 1.5.0
replicas:
  - name: shop-api
    count: 5
configMapGenerator:
  - name: shop-config
    literals:
      - LOG_LEVEL=warn
```

`configMapGenerator` додає до імені хеш вмісту (`shop-config-7f9k2`), тож змінена конфігурація сама перезапускає поди.

## Що обрати?

| | Helm | Kustomize |
| --- | --- | --- |
| Підхід | шаблони зі змінними | латки поверх звичайного YAML |
| Сильний у | пакуванні програм для інших | власних застосунках у кількох середовищах |
| Відкат | `helm rollback` | через Git |
| Слабкий у | шаблони стають нечитабельними | немає логіки й пакетів |

Багато команд мають обидва: Helm для сторонніх програм, Kustomize для власних.
