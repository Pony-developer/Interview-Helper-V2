## A private network

A **VPC** (AWS, Google) or **VNet** (Azure) is your private network in the cloud. It's divided into subnets:

```text
 VPC 10.0.0.0/16
 ┌───────────────────────────────────────────────┐
 │ PUBLIC subnet  10.0.1.0/24                    │
 │   load balancer, NAT gateway                  │ ◄── internet
 │ PRIVATE subnet 10.0.2.0/24                    │
 │   application servers, Kubernetes nodes       │
 │ PRIVATE subnet 10.0.3.0/24                    │
 │   database                                    │
 └───────────────────────────────────────────────┘
```

- **Public subnet**: there's a route to the internet gateway.
- **Private subnet**: can't be reached from the internet; goes out through **NAT**.
- The standard is **three tiers**: only the balancer is public.

**Security group**: a firewall around a machine. It's *stateful*: if a request was let in, the answer gets out by itself. A rule may refer to another group: "the database accepts port 5432 only from the group `app`". A **network ACL** protects a subnet and is *stateless*.

## IAM: who may do what

| Term | Meaning |
| --- | --- |
| **User** | a person |
| **Role** | a set of rights taken on temporarily, by a person or a service |
| **Policy** | a document: which actions on which resources are allowed |

```json
{
  "Effect": "Allow",
  "Action": ["s3:GetObject", "s3:PutObject"],
  "Resource": "arn:aws:s3:::acme-uploads/*"
}
```

Rules worth saying in an interview:

1. **Least privilege**: no `"Action": "*"`.
2. **Roles, not keys**: a VM, a pod or a pipeline gets a role and a temporary token.
3. **MFA for everybody**; nobody works under the root account.
4. **Separate accounts** (subscriptions, projects) for dev and prod.
5. An explicit `Deny` always beats `Allow`.
6. Turn on the audit log (CloudTrail, Activity Log).

## Money (FinOps)

The cloud bills everything: idle machines, outgoing traffic, forgotten disks. Where to save:

| Measure | Saving |
| --- | --- |
| turn off dev environments at night and on weekends | up to 65 % |
| right-size machines by their real load | 20–50 % |
| commit for 1–3 years (Reserved, Savings Plans) | 30–60 % |
| **spot** machines for what can be interrupted (CI, batch jobs) | up to 90 % |
| move old files to a cold storage class | 50–90 % |

And two habits: **tags** on every resource ("whose is it?") and a **budget alert**. Outgoing traffic and NAT are the favourite surprises on the bill.
