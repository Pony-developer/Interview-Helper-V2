**Infrastructure as code** (IaC) means servers, networks and databases are described in files, and a tool creates them. No clicking in a web console.

## Why

| Clicking | Code |
| --- | --- |
| "Who changed that firewall rule?" | `git log` |
| A second environment takes a week | run the same code with other parameters |
| Servers drift apart over time | all are created from one description |
| Restoring after a disaster from memory | from the repository |
| Changes without review | pull request |

Every hand-tuned server becomes a **snowflake**: unique and impossible to reproduce.

## Declarative and imperative

- **Declarative** ("I want three servers"): the tool works out the difference itself. Terraform, CloudFormation, Bicep, Kubernetes.
- **Imperative** ("create a server, then another"): step by step. Shell scripts, partly Ansible.

A declarative description is **idempotent**: apply it ten times and there are still three servers.

## Provisioning and configuration

| | Provisioning | Configuration management |
| --- | --- | --- |
| Does | creates infrastructure | sets up what is inside a machine |
| Tools | Terraform/OpenTofu, Pulumi, Bicep, CloudFormation | Ansible, Chef, Puppet |
| Example | a network, a VM, a database | packages, users, services |

They are often combined: Terraform creates a server, Ansible configures it. With containers the second part shrinks: everything is already in the image.

## Mutable and immutable

- **Mutable**: the server lives for years and gets updated in place.
- **Immutable**: a server is never changed. For an update a new image is built (Packer, Docker), new machines are started and the old ones destroyed. "Cattle, not pets."

Immutable is more predictable: there's no drift, and rollback is the previous image.

## Drift

**Drift** is a difference between code and reality, typically because someone "just quickly fixed it" by hand. The remedies: nobody has write access to production except the pipeline, and a nightly check (`terraform plan`) raises an alert about differences.

## Which tool?

- **Terraform / OpenTofu**: the de facto standard, works with any cloud. OpenTofu is the open fork made after Terraform's licence change in 2023.
- **Pulumi**: the same idea in TypeScript, Python, C#.
- **Bicep** (Azure), **CloudFormation / CDK** (AWS): for one cloud.
- **Crossplane**: infrastructure through Kubernetes.
