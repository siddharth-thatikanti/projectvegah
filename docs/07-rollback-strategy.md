# 7. TaskBoard — Rollback and Recovery Strategy

## Objective

Restore service quickly after a failed application deployment while protecting persistent PostgreSQL data.

## Application rollback on AWS ECS

Before deploying a new revision:

1. Describe the current ECS service.
2. Record the task-definition ARN currently in use.
3. Record the image tag/digest currently running.
4. Deploy the new task definition.
5. Wait for service stability.
6. Run health and smoke tests.

If the new deployment fails:

1. Update the ECS service to the saved previous task-definition ARN.
2. Wait for ECS to stabilize.
3. Confirm the previous tasks are running.
4. Confirm load-balancer target health.
5. Test the application endpoint and database-backed operation.
6. Preserve logs and deployment metadata for root-cause analysis.

Example inspection:

```bash
aws ecs describe-services \
  --cluster vegah-cluster \
  --services taskboard-ecr-45fc \
  --region ap-southeast-2 \
  --query 'services[0].taskDefinition' \
  --output text
```

Example rollback (replace the ARN with the saved previous revision):

```bash
aws ecs update-service \
  --cluster vegah-cluster \
  --service taskboard-ecr-45fc \
  --task-definition PREVIOUS_TASK_DEFINITION_ARN \
  --region ap-southeast-2
```

Wait for stability:

```bash
aws ecs wait services-stable \
  --cluster vegah-cluster \
  --services taskboard-ecr-45fc \
  --region ap-southeast-2
```

## Container image rollback

Keep immutable SHA-tagged images in GHCR. To roll back, deploy the previously successful SHA tag or digest. Do not rely on a mutable `latest` tag as the only rollback reference.

## Database rollback is different

Rolling back the container does not roll back database changes.

Use backward-compatible migration practices:

- Expand: add new columns/tables without breaking the old application.
- Deploy: release code that supports old and new schema.
- Migrate/backfill: populate new structures safely.
- Contract: remove obsolete structures only after the old application version is no longer needed.

Avoid destructive schema changes in the same release as an application deployment.

## Database recovery

- Take and verify backups before risky migrations.
- Enable and review RDS automated backups and retention.
- Use point-in-time recovery when supported and appropriate.
- Test restore procedures in a separate instance/environment.
- Record recovery point objective (RPO) and recovery time objective (RTO).
- Never test restore procedures against the production database.

## Azure rollback

For Azure migration, retain the previous AWS deployment until Azure has passed validation and the cutover is approved. Keep a known-good Azure container image revision and database recovery point. A DNS rollback may redirect traffic to AWS only while the AWS service and database remain operational and data consistency has been considered.

## Rollback checklist

- [ ] Previous application image/tag recorded.
- [ ] Previous ECS task-definition ARN recorded.
- [ ] Database backup/recovery point confirmed.
- [ ] New deployment health checks passed.
- [ ] On failure, previous application revision restored.
- [ ] Database schema compatibility checked.
- [ ] Smoke tests passed after rollback.
- [ ] Incident and cause documented.
