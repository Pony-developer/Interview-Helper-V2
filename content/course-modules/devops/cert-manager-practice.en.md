The shop gets its certificates by hand once a year, and once a year somebody forgets. Let **cert-manager** do it. Three documents:

1. A **ClusterIssuer** `letsencrypt` (`cert-manager.io/v1`), type `acme`:
   - server `https://acme-v02.api.letsencrypt.org/directory`;
   - email `ops@example.com`;
   - the account key is kept in the Secret `letsencrypt-key` (`privateKeySecretRef`);
   - one solver: `http01` through the ingress class `nginx`.
2. A **Certificate** `shop` in the namespace `prod`: for the names `shop.example.com` and `www.shop.example.com`, into the Secret `shop-tls`, issued by the ClusterIssuer `letsencrypt`.
3. An **Ingress** `shop` in the namespace `prod`, class `nginx`, which uses `shop-tls` for both names and sends all of `shop.example.com` to the service `shop-web`, port 80.
