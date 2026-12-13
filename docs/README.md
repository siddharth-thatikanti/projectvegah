# TaskBoard Project Documentation

This folder contains separate Markdown documents for the TaskBoard project.

## Document index

1. [Project objective](01-project-objective.md)
2. [Application and system architecture](02-application-architecture.md)
3. [Database design and PostgreSQL operations](03-database-and-postgresql.md)
4. [Local development and AWS setup](04-setup-and-deployment.md)
5. [GitHub Actions CI workflow](05-github-actions-ci.md)
6. [GitHub Actions CD workflow](06-github-actions-cd.md)
7. [Rollback and recovery strategy](07-rollback-strategy.md)
8. [AWS production architecture](08-aws-production-architecture.md)
9. [AWS PostgreSQL connectivity](09-aws-postgres-connectivity.md)
10. [AWS-to-Azure migration plan](10-azure-migration.md)

## Confirmed project facts

| Item | Current known value |
|---|---|
| Repository | `siddharth-thatikanti/projectvegah` |
| Branch | `main` |
| Application | TaskBoard |
| Backend | Python FastAPI served by Uvicorn |
| Database | PostgreSQL |
| Container image | `ghcr.io/siddharth-thatikanti/taskboard` |
| Container registry | GitHub Container Registry (GHCR); ECR is not used for this image flow |
| AWS region | `ap-southeast-2` |
| ECS cluster | `vegah-cluster` |
| ECS service | `taskboard-ecr-45fc` |
| ECS task family | `vegah-cluster-taskboard-ecr-45fc` |
| ECS container name | `Main` |
| Application/container port | `8000` |
| Load balancer | `ecs-express-gateway-alb-6515e869` |
| Domain previously tested | `whitestoneproperties.in` |
| CloudWatch log group | `/aws/ecs/vegah-cluster/taskboard-ecr-45fc-41ad` |
| RDS PostgreSQL endpoint | `database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com` |
| RDS database / master user | `postgres` / `postgres` |
| RDS port | `5432` |

## Important accuracy notes

- These documents describe the configuration and troubleshooting details known from the project discussion. Confirm live AWS settings before production changes.
- The RDS instance was reported as having public accessibility disabled. A security-group rule alone does not make a private RDS instance reachable from the public internet.
- The actual TaskBoard table names, columns, migration framework, environment-variable names in source code, CI workflow filenames, and exact Azure hosting target have not been confirmed. The documents mark these as items to inspect rather than inventing them.
- Never put database passwords, GitHub tokens, AWS access keys, or other secrets in these Markdown files or source control.
- A database password was pasted into chat during troubleshooting. Rotate that RDS master password and update the application secret store.
