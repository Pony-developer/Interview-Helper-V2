Hand the shop over to Argo CD. Write an `Application` (`argoproj.io/v1alpha1`):

1. Name `shop`, in the namespace `argocd`, project `default`.
2. Source: the repository `https://github.com/acme/shop-deploy.git`, branch `main`, folder `overlays/prod`.
3. Destination: the same cluster (`https://kubernetes.default.svc`), namespace `shop`.
4. Automatic sync that **deletes** resources removed from Git and **undoes manual changes**.
5. The namespace is created automatically: sync option `CreateNamespace=true`.
