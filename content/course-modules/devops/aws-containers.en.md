Where should a container run in AWS? There are three usual answers.

| | ECS on Fargate | EKS | Lambda (container image) |
| --- | --- | --- | --- |
| What it is | AWS's own orchestrator, without servers | Kubernetes | a function |
| You look after | nothing but the application | nodes, upgrades, add-ons | nothing |
| Cost of entry | 0 | a fee for the control plane + nodes | 0 |
| Suits | most applications | many teams, experience with K8s | rare events |

## The words of ECS

```text
 Cluster
  └─ Service "shop-api"           ← keep 3 copies, behind ALB   (≈ Deployment)
       └─ Task                    ← one running copy            (≈ Pod)
            └─ Task definition    ← what to run: image, CPU, variables
```

| Kubernetes | ECS |
| --- | --- |
| Pod | Task |
| Deployment | Service |
| Pod template | Task definition |
| Secret | a link to Secrets Manager |
| Service account | **Task role** |
| HPA | Service Auto Scaling |

## Two roles that are always confused

- **Execution role**: for ECS *itself*: to pull the image from ECR, write logs, fetch secrets **before** the start.
- **Task role**: for *your code*: to read from S3, write to SQS.

"The container can't reach S3: AccessDenied" → task role. "The task won't start: can't pull the image" → execution role (or no route to ECR from a private subnet).

## Networking

```text
 internet ─► ALB (public subnets) ─► Tasks (private subnets) ─► RDS (private)
                                         │
                                         └─► NAT gateway ─► internet
```

- `awsvpc` mode: each task has its own IP and security group.
- The database's group allows port 5432 **only from the tasks' group**.
- NAT gateways are charged per gigabyte. Images and S3 traffic are better through **VPC endpoints**: cheaper and not via the internet.

## Deploying

1. CI builds the image and pushes it to **ECR**.
2. It registers a new revision of the task definition with the new tag.
3. `aws ecs update-service`; ECS starts new tasks, waits for the ALB's health check, stops the old ones.
4. **Circuit breaker**: if new tasks keep failing, ECS rolls back by itself. Turn it on, it's off by default.

```json
"deploymentConfiguration": {
  "deploymentCircuitBreaker": { "enable": true, "rollback": true },
  "minimumHealthyPercent": 100,
  "maximumPercent": 200
}
```

## "The task keeps restarting"

1. `aws ecs describe-tasks` → the field `stoppedReason`.
2. `CannotPullContainerError` → execution role, network, tag.
3. `OutOfMemoryError` / exit 137 → more memory.
4. `failed ELB health checks` → the path, the port, a longer `healthCheckGracePeriodSeconds`.
5. CloudWatch Logs: what did the application say?
