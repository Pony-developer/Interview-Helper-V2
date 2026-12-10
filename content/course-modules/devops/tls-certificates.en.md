TLS does two things: it **encrypts** the connection and **proves** that the server is who it says it is.

## The handshake, in plain words

```text
 client: hello, I know these ciphers; I'm looking for shop.example.com (SNI)
 server: hello, here's my certificate and my half of the key
 client: checks the certificate; sends its half
 both:   compute the same secret key; from now on everything is encrypted
```

TLS 1.3 needs one round trip. TLS 1.0 and 1.1 are retired; allow 1.2 and 1.3.

## What the browser checks

1. **Name**: the address is among the names in the certificate (SAN).
2. **Date**: it's not expired.
3. **Chain**: it's signed by somebody who is signed by a trusted root.
4. It hasn't been revoked.

```text
 root CA (in the operating system)
   └─ intermediate CA
        └─ shop.example.com      ← your certificate
```

The server must send **its own certificate and the intermediate ones**. A frequent bug: the intermediate wasn't configured. Browsers sometimes manage, but `curl`, Java and mobile apps say `unable to get local issuer certificate`. Use `fullchain.pem`, not `cert.pem`.

## Free and automatic: ACME

Let's Encrypt issues a certificate once you prove you own the domain:

| Challenge | How | When |
| --- | --- | --- |
| **HTTP-01** | puts a file at `/.well-known/acme-challenge/` | an ordinary site with port 80 open |
| **DNS-01** | creates a `TXT` record | wildcards `*.example.com`, internal servers |

The lifetime is 90 days now and public certificates are getting shorter (47 days by 2029), so renewal must be automatic: certbot, Caddy, **cert-manager** in Kubernetes.

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: shop
spec:
  secretName: shop-tls
  dnsNames: [shop.example.com]
  issuerRef:
    name: letsencrypt
    kind: ClusterIssuer
```

## Where TLS ends

- **At the balancer** (TLS termination): simple; inside, traffic goes in the open.
- **Re-encryption**: the balancer opens it and encrypts again.
- **mTLS**: *both* sides show certificates. For service-to-service traffic, usually through a service mesh.

## Diagnosis

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```

| Error | Cause |
| --- | --- |
| `certificate has expired` | automatic renewal broke, or nginx wasn't reloaded |
| `hostname mismatch` | no such name in SAN, or the wrong site answered (SNI) |
| `unable to get local issuer` | the intermediate certificate is missing |
| `self-signed certificate` | an internal CA the client doesn't know |

And an alert 21 days before expiry. Expired certificates have brought down whole countries' mobile networks.
