Магазин отримує сертифікати руками раз на рік, і раз на рік хтось про це забуває. Хай цим займається **cert-manager**. Три документи:

1. **ClusterIssuer** `letsencrypt` (`cert-manager.io/v1`), тип `acme`:
   - сервер `https://acme-v02.api.letsencrypt.org/directory`;
   - email `ops@example.com`;
   - ключ акаунта зберігається в Secret `letsencrypt-key` (`privateKeySecretRef`);
   - один solver: `http01` через ingress-клас `nginx`.
2. **Certificate** `shop` у просторі імен `prod`: для імен `shop.example.com` і `www.shop.example.com`, у Secret `shop-tls`, видає ClusterIssuer `letsencrypt`.
3. **Ingress** `shop` у просторі імен `prod`, клас `nginx`, який використовує `shop-tls` для обох імен і весь `shop.example.com` спрямовує на сервіс `shop-web`, порт 80.
