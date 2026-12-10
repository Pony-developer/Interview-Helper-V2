AWS has more than two hundred services. A typical web application uses about ten, so it's enough to know those well.

## The map

| Task | Service | One sentence |
| --- | --- | --- |
| A server | **EC2** | a virtual machine by the second |
| Files | **S3** | unlimited storage of objects |
| A disk for a server | **EBS** | attached to one EC2, lives in one zone |
| A shared folder | **EFS** | network file system for many |
| SQL | **RDS / Aurora** | managed PostgreSQL, MySQL |
| Key-value | **DynamoDB** | NoSQL without servers |
| Cache | **ElastiCache** | Redis/Valkey |
| Containers | **ECS + Fargate** | without servers or Kubernetes |
| Functions | **Lambda** | code in response to an event, up to 15 minutes |
| Queue / notifications | **SQS / SNS** | work for one / a message to many |
| HTTP entrance | **ALB, CloudFront, Route 53** | balancer, CDN, DNS |
| Secrets | **Secrets Manager** | with automatic rotation |
| Logs and metrics | **CloudWatch** | |
| Who did what | **CloudTrail** | audit of every API call |

## S3: what they ask

- The name of a bucket is **unique worldwide**.
- New buckets are private; **Block Public Access** stays on. Public files are handed out through CloudFront.
- **Versioning** saves you from accidental deletion.
- **Lifecycle** moves old objects to cheaper classes: Standard → Infrequent Access → Glacier.
- A **presigned URL** gives temporary access to one object, so a browser can upload directly, not through your server.

## EC2: what they ask

- **AMI**: the image a machine starts from.
- **Security group**: its firewall (stateful).
- **User data**: a script at first start.
- **Auto Scaling group** + **launch template**: keeps N machines and replaces sick ones.
- **On-demand / Reserved / Spot**: full price / a discount for a commitment / up to −90 %, but they can be taken away with two minutes' notice.
- **IMDSv2**: a metadata address that hands out the role's temporary keys. Require version 2: the first one was used in famous thefts.

## Lambda: what they ask

Up to 15 minutes, up to 10 GB of memory (more memory = more CPU), a **cold start** of hundreds of milliseconds. No state between calls. Beware: a thousand parallel Lambdas open a thousand connections to the database → RDS Proxy.

## SQS + SNS: fan-out

```text
 order created ─► SNS topic ─┬─► SQS warehouse ─► worker
                             ├─► SQS email     ─► Lambda
                             └─► SQS analytics ─► …
```

Each consumer has its own queue: one failing doesn't stop the others.
