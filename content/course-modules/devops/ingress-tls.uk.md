Фронтенд і бекенд працюють у просторі імен `shop`, а `example.com` указує на кластер. Зараз Ingress лише надсилає `/` до фронтенду й через звичайний HTTP. Допишіть `ingress.yaml` (два об'єкти через `---`):

1. **ClusterIssuer** `letsencrypt-prod`:
   - робочий ACME-сервер `https://acme-v02.api.letsencrypt.org/directory`;
   - контактний e-mail і `privateKeySecretRef` для ключа облікового запису;
   - розв'язувач `http01`, що використовує клас Ingress `traefik`.
2. **Ingress** `shop`:
   - `ingressClassName: traefik`;
   - анотація `cert-manager.io/cluster-issuer: letsencrypt-prod`;
   - розділ `tls` для `example.com` і `www.example.com` із секретом `shop-tls`;
   - на `example.com` шлях `/api` веде до Service `backend` (порт `80`), а `/` — до `frontend`;
   - `www.example.com` теж віддає фронтенд.
