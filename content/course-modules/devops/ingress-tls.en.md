The frontend and the backend run in the namespace `shop`, and `example.com` points to the cluster. Right now the Ingress only sends `/` to the frontend, over plain HTTP. Finish `ingress.yaml` (two objects separated by `---`):

1. A **ClusterIssuer** `letsencrypt-prod`:
   - the production ACME server `https://acme-v02.api.letsencrypt.org/directory`;
   - a contact e-mail and a `privateKeySecretRef` for the account key;
   - an `http01` solver that uses the ingress class `traefik`.
2. The **Ingress** `shop`:
   - `ingressClassName: traefik`;
   - the annotation `cert-manager.io/cluster-issuer: letsencrypt-prod`;
   - a `tls` section for `example.com` and `www.example.com` with the secret `shop-tls`;
   - on `example.com`, `/api` goes to the Service `backend` (port `80`) and `/` to `frontend`;
   - `www.example.com` also serves the frontend.
