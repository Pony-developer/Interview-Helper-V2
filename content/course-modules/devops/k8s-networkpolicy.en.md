In the namespace `shop`, pods labelled `app: api` may be called by anyone, even by a hacked pod of another team. Write **two** NetworkPolicies (`networking.k8s.io/v1`) in the namespace `shop`:

1. `deny-all`: selects **every** pod of the namespace and forbids all **incoming** traffic.
2. `api-from-web`: allows pods `app: api` to receive traffic **only** from pods `app: web`, on TCP port `3000`.
