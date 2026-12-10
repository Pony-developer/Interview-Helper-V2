Команда безпеки тримає простір імен із політикою `restricted`, і ваш Deployment туди не приймають. Захистіть його:

1. Под працює від **непривілейованого** користувача: `runAsNonRoot: true`, `runAsUser: 10001` (у `securityContext` пода).
2. Под використовує профіль seccomp `RuntimeDefault`.
3. Контейнер не може отримати більше прав: `allowPrivilegeEscalation: false`.
4. Файлова система контейнера — **лише для читання** (`readOnlyRootFilesystem`).
5. Усі **capabilities** Linux відкинуто.
6. Застосунку потрібна тека `/tmp` для запису: дайте їй том `emptyDir`.
7. Под не звертається до API Kubernetes: `automountServiceAccountToken: false`.
8. Приберіть привілейований режим і змонтований сокет Docker.
