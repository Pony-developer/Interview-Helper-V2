"The service doesn't respond" is the most common ticket in operations. To solve it you walk the path of a request, step by step.

## What happens when you open https://shop.example.com

1. **DNS** turns the name into an IP address.
2. **TCP** opens a connection to port 443 (three-way handshake: SYN, SYN-ACK, ACK).
3. **TLS** checks the certificate and agrees on encryption keys.
4. **HTTP** sends the request. Usually it reaches a **load balancer**, which passes it to one of the servers.
5. The application answers, perhaps after asking a database.

Every step can fail, and each fails differently.

## Debugging by layers

| Step | Command | Typical failure |
| --- | --- | --- |
| DNS | `dig +short shop.example.com` | empty answer, old IP still cached (TTL) |
| Network | `nc -vz host 443` | **timeout** = firewall drops it; **refused** = nothing listens |
| TLS | `openssl s_client -connect host:443 -servername host` | expired certificate, wrong name |
| HTTP | `curl -v https://host/health` | 502, 503, 504 |
| On the server | `ss -tulpn` | listening on 127.0.0.1 only |

**Timeout or refused?** *Connection refused* means the machine answered "no one is on this port". *Timeout* means packets vanish: a firewall, security group or wrong route. This one distinction saves hours.

Another classic: the app listens on `127.0.0.1` inside a container, so nobody outside can reach it. Bind to `0.0.0.0`.

## Gateway errors

- **502 Bad Gateway**: the proxy reached the app and got garbage or a refused connection; the app crashed.
- **503 Service Unavailable**: no healthy backend, or overload.
- **504 Gateway Timeout**: the app is alive but too slow.

## Ports worth remembering

`22` SSH, `53` DNS, `80` HTTP, `443` HTTPS, `3306` MySQL, `5432` PostgreSQL, `6379` Redis, `27017` MongoDB, `6443` Kubernetes API, `9090` Prometheus.

## Private networks and CIDR

`10.0.0.0/16` means the first 16 bits are fixed: 65,536 addresses. `/24` gives 256, `/32` exactly one. `0.0.0.0/0` is "the whole internet": in a firewall rule for SSH or a database it is a mistake.

Private ranges: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. Machines there reach the internet through **NAT** and can't be reached from outside.

## SSH

```bash
ssh-keygen -t ed25519                 # key pair: the private key never leaves your machine
ssh-copy-id user@host                 # install the public key
ssh -J bastion user@10.0.1.5          # jump through a bastion host
ssh -L 5432:db.internal:5432 bastion  # tunnel: the remote database on your localhost
```

On servers disable password login and root login.
