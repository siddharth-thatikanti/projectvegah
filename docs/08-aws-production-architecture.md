# 8. TaskBoard — AWS Production Architecture

## Known production components

```text
Users / Clients
      |
      v
HTTPS domain: whitestoneproperties.in
      |
      v
Application Load Balancer
ecs-express-gateway-alb-6515e869
      |
      v
ECS service: taskboard-ecr-45fc
Cluster: vegah-cluster
      |
      v
ECS task / container: Main
FastAPI + Uvicorn
Port: 8000
      |
      v
AWS RDS for PostgreSQL
Endpoint: database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com
Port: 5432
```

The diagram is a logical view. Confirm the actual subnet placement, listener/rule configuration, target group, ECS launch type/capacity provider, and RDS security group in AWS before treating it as a complete network diagram.

## Delivery path

```text
GitHub main
   -> GitHub Actions CI
   -> Docker build
   -> GHCR image
   -> GitHub Actions CD
   -> ECS task-definition revision
   -> ECS service
   -> ALB / HTTPS domain
```

## Network and security boundaries

- Public users should reach the application through HTTPS at the load balancer, not directly through the container task.
- Keep ECS tasks and RDS in private subnets where possible.
- Allow inbound application traffic to the ECS task only from the load balancer security group.
- Allow PostgreSQL TCP `5432` to RDS only from the ECS task security group or other explicitly approved private clients.
- Do not expose PostgreSQL to `0.0.0.0/0`.
- Store database credentials in AWS Secrets Manager or another approved secret store and inject them at runtime.
- Use least-privilege IAM roles for ECS task execution and application access.
- Enable encryption in transit and at rest where supported.
- Keep application logs in CloudWatch and avoid logging secrets or personal data.

## Observability

Known CloudWatch log group:

```text
/aws/ecs/vegah-cluster/taskboard-ecr-45fc-41ad
```

Monitor:

- ECS task restarts and deployment failures.
- CPU and memory utilization.
- Load balancer target health and HTTP 4xx/5xx responses.
- Application errors and request latency.
- PostgreSQL connection count, CPU, storage, and database connections.
- Database backup status and restore readiness.

## Production validation

- Confirm HTTPS certificate and domain routing.
- Confirm target group health.
- Confirm the health check tests the application, not merely an open TCP port.
- Confirm the application can query PostgreSQL.
- Confirm persistent records remain after task replacement.
- Confirm logs, alarms, backups, and recovery procedures.
