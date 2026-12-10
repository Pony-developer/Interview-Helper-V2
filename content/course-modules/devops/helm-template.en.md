Turn this fixed manifest into a **Helm template** `templates/deployment.yaml`:

1. The name is built from the release: `{{ .Release.Name }}-api`.
2. The number of replicas comes from `.Values.replicas`.
3. The image is assembled from `.Values.image.repository` and `.Values.image.tag`; if the tag is empty, **`.Chart.AppVersion`** is used (the function `default`).
4. Variables from the map `.Values.env` are written in a loop: `range $key, $value := .Values.env`. Values must be **quoted** (`quote`).
5. Resources are copied whole from `.Values.resources`: `toYaml` and `nindent`.
6. The whole block `resources:` appears only if it is set (`if` or `with`).
