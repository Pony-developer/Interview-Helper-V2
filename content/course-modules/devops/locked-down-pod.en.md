The security team runs a namespace with the policy `restricted`, and your Deployment isn't accepted. Harden it:

1. The pod runs as a **non-root** user: `runAsNonRoot: true`, `runAsUser: 10001` (in the pod's `securityContext`).
2. The pod uses the seccomp profile `RuntimeDefault`.
3. The container can't gain more rights: `allowPrivilegeEscalation: false`.
4. The container's file system is **read-only** (`readOnlyRootFilesystem`).
5. All Linux **capabilities** are dropped.
6. The application needs a writable `/tmp`: give it an `emptyDir` volume.
7. The pod doesn't talk to the Kubernetes API: `automountServiceAccountToken: false`.
8. Remove the privileged mode and the mounted Docker socket.
