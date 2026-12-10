The `payments` service causes trouble: during releases users get errors, hung pods are never restarted, and once it ate all the memory of a node.

Complete the container `app` (it listens on port `8080`):

1. **startupProbe** on `/healthz` that allows at least **60 seconds** to start: `failureThreshold` × `periodSeconds` ≥ 60. Use a period of `5` and a threshold of `12` or more.
2. **livenessProbe** on `/healthz` (only the process, no dependencies).
3. **readinessProbe** on `/ready`.
4. **Requests**: CPU `100m`, memory `128Mi`.
5. **Limit**: memory `256Mi`.
6. A **preStop** hook that runs `sleep 5`.
