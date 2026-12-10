Передайте магазин під керування Argo CD. Напишіть `Application` (`argoproj.io/v1alpha1`):

1. Ім'я `shop`, у просторі імен `argocd`, проєкт `default`.
2. Джерело: репозиторій `https://github.com/acme/shop-deploy.git`, гілка `main`, тека `overlays/prod`.
3. Призначення: той самий кластер (`https://kubernetes.default.svc`), простір імен `shop`.
4. Автоматична синхронізація, яка **видаляє** ресурси, що зникли з Git, і **скасовує ручні зміни**.
5. Простір імен створюється автоматично: опція `CreateNamespace=true`.
