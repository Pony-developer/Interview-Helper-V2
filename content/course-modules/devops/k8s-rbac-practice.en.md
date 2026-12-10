The CI pipeline deploys into the namespace `shop` with the rights of `cluster-admin`. If its token leaks, the thief owns the cluster. Give it only what it needs:

1. A **ServiceAccount** `ci` in the namespace `shop`.
2. A **Role** `deployer` in `shop` (a Role, not a ClusterRole):
   - Deployments (API group `apps`): `get`, `list`, `watch`, `patch`, `update`;
   - Pods (the core API group `""`): only `get`, `list`, `watch`.
3. A **RoleBinding** `ci-deployer` in `shop`, giving the role `deployer` to the account `ci`.
4. No stars (`*`), no access to Secrets, no ClusterRoleBinding.
