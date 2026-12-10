Перетворіть цей незмінний маніфест на **шаблон Helm** `templates/deployment.yaml`:

1. Ім'я будується з назви релізу: `{{ .Release.Name }}-api`.
2. Кількість реплік береться з `.Values.replicas`.
3. Образ складається з `.Values.image.repository` і `.Values.image.tag`; якщо тег порожній, береться **`.Chart.AppVersion`** (функція `default`).
4. Змінні з `.Values.env` записуються в циклі: `range $key, $value := .Values.env`. Значення мають бути **в лапках** (`quote`).
5. Ресурси копіюються цілком із `.Values.resources`: `toYaml` і `nindent`.
6. Увесь блок `resources:` з'являється, лише якщо його задано (`if` або `with`).
