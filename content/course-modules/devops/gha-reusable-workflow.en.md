Ten services copy the same deployment job. Turn it into a **reusable workflow** `deploy.yml` that others call:

1. It's started only by another workflow: `on: workflow_call`.
2. Inputs: **`environment`** and **`image`**, both required strings; **`replicas`**: a number, optional, `2` by default.
3. It requires the secret **`KUBE_CONFIG`**.
4. Job **`deploy`** on `ubuntu-latest` in the environment taken from the **input**; one deployment per environment at a time (`concurrency` with the same input).
5. A step runs `kubectl set image deployment/app app="$IMAGE"`: the image goes through a variable `IMAGE` in `env`, not inserted directly into the command.
6. Another step scales: `kubectl scale deployment/app --replicas=…` from the input `replicas` (also through `env`).
