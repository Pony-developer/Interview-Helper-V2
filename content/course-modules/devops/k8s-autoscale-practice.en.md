Black Friday is coming. Prepare `shop-api` so that it survives the load and a server failure. Write three documents:

1. In the **Deployment**, set a rolling update that never drops below the wanted number of pods: `maxUnavailable: 0`, `maxSurge: 1`.
2. Remove `replicas` from the Deployment: from now on the autoscaler decides.
3. An **HPA** `shop-api` (`autoscaling/v2`) for this Deployment: from **3** to **20** pods, target CPU utilization **70 %**.
4. The HPA needs a CPU request: give the container `api` a request of `200m`.
5. A **PodDisruptionBudget** `shop-api` (`policy/v1`): at least **2** pods with `app: shop-api` stay available.
