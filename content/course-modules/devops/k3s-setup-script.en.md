Building the cluster by hand once is instructive. Building it by hand twice is a waste. Turn the steps of the lecture into a script that runs from your laptop and talks to both servers over SSH.

`MASTER` is `203.0.113.10`, `WORKER` is `203.0.113.11`. Fill in the four steps:

1. Install the k3s **server** on the master with the installer from `https://get.k3s.io`.
2. Read the join token from `/var/lib/rancher/k3s/server/node-token` into a variable.
3. Install the k3s **agent** on the worker: `K3S_URL` must point to the master on port `6443`, and `K3S_TOKEN` must carry the token.
4. Copy `/etc/rancher/k3s/k3s.yaml` to the laptop with `scp`, replace `127.0.0.1` in the copy with the master's address, make it readable only by you (`chmod 600`), and use it.

Keep the steps in this order, with `kubectl get nodes` at the end.

Nothing is executed here: the checklist reads the script. In real life you'd run it against two fresh servers and see both nodes `Ready`.
