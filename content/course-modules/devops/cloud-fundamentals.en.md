**The cloud** is someone else's data centre rented by the hour, with an API. The three big providers are **AWS**, **Azure** and **Google Cloud**; the ideas are the same, only names differ.

## Who is responsible for what

| | You manage | The provider manages | Example |
| --- | --- | --- | --- |
| **IaaS** | OS, runtime, app, data | hardware, network | a virtual machine (EC2) |
| **PaaS** | app and data | OS, runtime, scaling | App Service, Cloud Run |
| **FaaS / serverless** | a function's code | everything else | Lambda, Azure Functions |
| **SaaS** | only your data | everything | Gmail, Dynamics 365 |

The **shared responsibility model**: the provider secures the cloud *itself*; you secure what you put *in* it: access rights, encryption, updates of your VM. Most cloud leaks are customers' configuration mistakes, such as an open storage bucket.

## Regions and zones

- A **region** is a geographic area (Frankfurt, Warsaw).
- An **availability zone** (AZ) is a separate data centre within a region with its own power and network.

Run at least two copies in **different zones**, and a fire in one building won't stop you. A second region is for disasters and for users on other continents; it costs much more.

## The same things under three names

| What | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Virtual machine | EC2 | Virtual Machines | Compute Engine |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Managed SQL | RDS | Azure SQL, Database for PostgreSQL | Cloud SQL |
| Kubernetes | EKS | AKS | GKE |
| Containers without a cluster | ECS/Fargate | Container Apps | Cloud Run |
| Functions | Lambda | Functions | Cloud Run functions |
| Message queue | SQS | Service Bus | Pub/Sub |
| Secrets | Secrets Manager | Key Vault | Secret Manager |
| Identity | IAM | Entra ID, RBAC | IAM |
| Monitoring | CloudWatch | Azure Monitor | Cloud Monitoring |

## How to run an application?

```text
 event now and then, up to a few minutes      → functions
 ordinary container, no wish to run a cluster → Cloud Run / Container Apps / Fargate
 dozens of services, a platform team          → Kubernetes
 old program, special OS                      → virtual machine
```

## Scaling

- **Vertical**: a bigger machine. Simple, but there is a ceiling and a restart.
- **Horizontal**: more machines. Needs a stateless app and a load balancer.

**Autoscaling** adds machines under load and removes them at night. This elasticity is the main reason the cloud can be cheaper than your own hardware.
