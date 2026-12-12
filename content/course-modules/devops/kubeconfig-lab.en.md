You've copied the kubeconfig of your new k3s cluster to your laptop. As k3s wrote it, it points to `127.0.0.1` and calls everything `default`, which will clash the moment you add a second cluster.

Fix the file:

1. Rename the cluster to `lab` and point it to `https://203.0.113.10:6443`.
2. Keep its `certificate-authority-data`: don't "fix" connection errors with `insecure-skip-tls-verify`.
3. Rename the user to `lab-admin`.
4. Create a context `lab` that joins the cluster `lab`, the user `lab-admin` and the namespace `shop`, so that `kubectl get pods` shows your app without `-n shop`.
5. Make `lab` the current context.
6. Leave nothing called `default`.

The long certificate values are shortened here; keep them as they are.
