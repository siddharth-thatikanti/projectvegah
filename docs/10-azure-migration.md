# 10. TaskBoard — AWS-to-Azure Migration Plan

## Goal

Move the complete TaskBoard application from its current AWS ECS deployment to Azure, including the FastAPI application, container image deployment, PostgreSQL connectivity, secrets, networking, monitoring, and CI/CD.

The project discussion confirms that PostgreSQL is required. The exact Azure compute target has not yet been selected. This document uses Azure Container Apps as a proposed container-hosting target; confirm the target before implementing the workflow.

## Current AWS baseline

- Application: FastAPI + Uvicorn.
- Container image: `ghcr.io/siddharth-thatikanti/taskboard`.
- AWS ECS cluster: `vegah-cluster`.
- AWS ECS service: `taskboard-ecr-45fc`.
- AWS region: `ap-southeast-2`.
- AWS RDS PostgreSQL endpoint: `database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com`.
- Database name: `postgres`.

## Proposed Azure target architecture

```text
Users
  |
  v
Azure ingress / HTTPS endpoint
  |
  v
Azure Container Apps
TaskBoard FastAPI container
Port 8000
  |
  v
Azure Database for PostgreSQL Flexible Server
Port 5432
```

Supporting services:

- Azure Container Registry (ACR) or GHCR as the image registry.
- Azure Key Vault for database credentials and other secrets.
- Azure Monitor / Log Analytics for logs and metrics.
- VNet integration/private networking for the application-to-database path.

The app can continue using GHCR during an initial migration if Azure can authenticate and pull the package. Moving the image to ACR is optional, not a requirement for moving the application runtime.

## Azure resources to prepare

1. Resource group.
2. Azure Container Apps environment (if Container Apps is selected).
3. Container App configured with image, port `8000`, ingress, scaling, and health probes.
4. Azure Database for PostgreSQL Flexible Server.
5. Database and application database user.
6. Network rules or private connectivity between the app and database.
7. Key Vault or secure application secrets.
8. Log Analytics workspace / Azure Monitor.
9. Custom domain and TLS certificate, if retaining `whitestoneproperties.in`.

## Database migration

Do not assume that changing the application host automatically moves database records.

1. Identify the actual source database, schemas, tables, extensions, roles, and database size.
2. Confirm the AWS RDS source database is reachable from the migration environment.
3. Create the Azure PostgreSQL Flexible Server and target database.
4. Check PostgreSQL major-version compatibility and required extensions.
5. Take a consistent backup/export of the source database.
6. Restore/import into Azure PostgreSQL using an approved PostgreSQL migration method.
7. Compare schema, row counts, and important application queries.
8. Test the application against Azure PostgreSQL.
9. Plan a write freeze or replication/cutover method to avoid losing writes during final migration.
10. Keep the AWS database intact until Azure validation and rollback windows are complete.

For a small database with an approved maintenance window, `pg_dump` and `pg_restore` may be suitable. For larger databases or low-downtime requirements, assess Azure Database Migration Service or a PostgreSQL logical replication approach. Validate extensions, roles, ownership, and permissions after migration.

Example logical backup (run from a host that can reach the source):

```bash
pg_dump \
  --host=SOURCE_RDS_ENDPOINT \
  --port=5432 \
  --username=postgres \
  --format=custom \
  --no-owner \
  --file=taskboard.dump \
  postgres
```

Restore example:

```bash
pg_restore \
  --host=AZURE_POSTGRES_HOST \
  --port=5432 \
  --username=AZURE_DB_USER \
  --dbname=AZURE_DB_NAME \
  --no-owner \
  taskboard.dump
```

Supply passwords securely through an interactive prompt or approved secret mechanism. Do not put passwords in shell history or documentation.

## Application configuration changes

The application should already use environment-driven database configuration. If so, the main deployment change is to provide the Azure PostgreSQL connection string through the Azure secret store.

Generic connection URL shape:

```text
postgresql://DB_USER:DB_PASSWORD@AZURE_POSTGRES_HOST:5432/DB_NAME
```

Use the driver-specific URL scheme required by the application. Configure TLS according to Azure PostgreSQL requirements and use certificate validation appropriate to the runtime.

Review these items in the code and Docker image:

- Database host and URL are not hard-coded.
- The app listens on `0.0.0.0:8000`.
- The container starts with the expected Uvicorn command.
- Startup does not assume the database is instantly available; retry/backoff is handled.
- Health probes distinguish process liveness from database readiness.
- Database migrations are run in a controlled release step, not concurrently by every replica.

## GitHub Actions CD changes

The AWS CD workflow currently targets ECS. For Azure, replace the AWS deployment stages with Azure deployment stages:

| Existing AWS stage | Azure replacement |
|---|---|
| AWS credentials / OIDC | Azure login using GitHub OIDC federated credentials |
| Describe ECS task definition | Read/define Container App deployment configuration |
| Update task definition image | Set Container App image to the CI-produced GHCR/ACR tag |
| Register task definition | Deploy/update Azure Container App revision |
| Update ECS service | Update Container App |
| Wait for ECS stability | Wait for provisioning/revision readiness |
| ECS/ALB health verification | Container App revision, ingress, probe, and API smoke tests |
| ECS task-definition rollback | Route traffic to previous healthy revision or redeploy previous image |

Keep the CI workflow's build/test/image-publish stages unless there is a deliberate registry change. Ensure CD deploys the exact commit SHA or digest created by CI.

## Cutover plan

1. Build Azure infrastructure without changing live AWS traffic.
2. Restore a copy of PostgreSQL data into Azure.
3. Deploy TaskBoard to Azure using the Azure database.
4. Run API, authentication, CRUD, persistence, and load tests.
5. Validate logs, monitoring, secrets, TLS, and backups.
6. Schedule a maintenance window or establish replication for final data sync.
7. Stop or freeze writes to the AWS source during final synchronization.
8. Apply final database changes to Azure and verify counts/checksums.
9. Switch DNS or ingress traffic to Azure.
10. Monitor errors, latency, and database connections.
11. Keep AWS resources available during the agreed rollback window.
12. Decommission AWS only after business approval and backup retention checks.

## Rollback plan

If Azure fails before cutover, leave AWS serving production traffic.

If Azure fails after cutover:

- Stop or restrict writes to avoid split-brain data.
- Determine whether new records were written to Azure after cutover.
- Reconcile or replicate those writes before returning traffic to AWS.
- Switch DNS/traffic back only when the AWS application and database are consistent and ready.
- Validate the AWS health endpoint and database-backed operations.

DNS rollback alone is not enough if data has been written to the Azure database.

## Migration acceptance checklist

- [ ] Azure application starts and listens on port 8000.
- [ ] Azure app can connect securely to Azure PostgreSQL.
- [ ] Source data is present in Azure.
- [ ] Table counts and representative records match.
- [ ] CRUD operations pass.
- [ ] Persistent data survives app revision replacement.
- [ ] Secrets are stored outside Git and the container image.
- [ ] CI publishes a traceable image tag/digest.
- [ ] CD deploys that exact image.
- [ ] Health probes and smoke tests pass.
- [ ] Custom domain and HTTPS work.
- [ ] Monitoring, backups, and rollback have been tested.
