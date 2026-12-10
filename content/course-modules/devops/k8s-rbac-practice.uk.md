Конвеєр CI розгортає в простір імен `shop` із правами `cluster-admin`. Якщо його токен витече, зловмисник отримає весь кластер. Дайте йому лише потрібне:

1. **ServiceAccount** `ci` у просторі `shop`.
2. **Role** `deployer` у `shop` (саме Role, а не ClusterRole):
   - Deployments (група API `apps`): `get`, `list`, `watch`, `patch`, `update`;
   - Pods (основна група API `""`): лише `get`, `list`, `watch`.
3. **RoleBinding** `ci-deployer` у `shop`, що дає роль `deployer` акаунту `ci`.
4. Жодних зірочок (`*`), доступу до Secrets чи ClusterRoleBinding.
