# 6. TaskBoard — GitHub Actions CD Workflow

## Purpose

The CD workflow deploys the container image produced by CI to the existing AWS ECS service. The project requirement established in the discussion is to use GHCR for the TaskBoard image; do not add ECR as the image source for this workflow.

## Known deployment target

```text
AWS region:       ap-southeast-2
ECS cluster:      vegah-cluster
ECS service:      taskboard-ecr-45fc
Task family:      vegah-cluster-taskboard-ecr-45fc
Container name:   Main
Container port:   8000
Image repository: ghcr.io/siddharth-thatikanti/taskboard
```

## Expected triggers

- `workflow_run` after the CI workflow completes successfully on `main`.
- `workflow_dispatch` for an intentional manual deployment, optionally accepting an image tag.

The CD workflow must check the upstream CI conclusion before deploying. A completed-but-failed CI run must not trigger deployment.

## CD job responsibilities

| Job / stage | Function |
|---|---|
| Checkout | Checks out the same source revision that CI built, where needed for deployment metadata. |
| Validate CI result | Confirms the triggering CI workflow succeeded. |
| Resolve image tag | Uses the CI commit SHA or an explicitly supplied manual tag. |
| GHCR verification | Authenticates if needed and verifies the expected image manifest exists. |
| AWS authentication | Obtains AWS credentials using GitHub OIDC where configured, or the approved stored credentials. |
| Retrieve task definition | Downloads the currently active ECS task definition. |
| Update container image | Changes the `Main` container image to the exact GHCR tag or digest. |
| Register task definition | Registers a new revision while preserving required task settings, roles, environment, logging, and port mappings. |
| Deploy ECS service | Updates `taskboard-ecr-45fc` to use the new task-definition revision. |
| Wait for stability | Waits for ECS to report the service stable. |
| Verify deployment | Checks running task count, deployment state, target health, and an application-level endpoint. |
| Rollback | Restores the previous task-definition revision if deployment or verification fails. |
| Report result | Emits useful success/failure information without exposing secrets. |

## Important implementation requirements

1. Deploy the exact SHA tag produced by CI, not a different or guessed tag.
2. Do not deploy if the CI workflow failed or was cancelled.
3. Verify that the GHCR manifest exists before registering a task definition.
4. Preserve all existing task-definition properties when changing the image.
5. Use the correct container name: `Main`.
6. Wait for ECS stability and then perform an application-level health check.
7. Save the previous task-definition ARN before updating the service.
8. On failure, update the ECS service back to the previous task definition and wait for stability.
9. Grant the CD identity only the IAM permissions it needs, including `iam:PassRole` for the task execution/task role where required.
10. Prefer GitHub OIDC federation to long-lived AWS access keys.

## AWS IAM permissions

The deployment identity generally needs the relevant ECS read/update/register actions, such as:

- Describe cluster, service, task definitions, and tasks.
- Register task definition.
- Update ECS service.
- Describe deployments and wait/check status.
- Pass only the approved ECS task role and execution role.

Add `iam:PassRole` for the exact permitted role ARNs. Do not grant broad `iam:*`.

Earlier troubleshooting showed errors involving `ecs:ListTaskSets` and `ecs:ListCapacityProviders`. Add permissions only if the actual action used by the workflow requires them; do not grant unrelated permissions automatically.

## Health verification

A running ECS task is not sufficient proof that the application works. Verify:

- ECS service has the expected running task count.
- Deployment rollout state is successful.
- Container health check is healthy, if configured.
- Load balancer target is healthy.
- The application health endpoint returns the expected success response.
- A database-backed API request succeeds.

The actual health URL has not been confirmed in the project details. Discover it from FastAPI routes and configure the workflow with the correct path.

## Failure conditions

Fail the deployment if:

- The image tag or digest is missing from GHCR.
- AWS authentication fails.
- Task-definition registration fails.
- ECS cannot reach a stable state.
- The application health check fails.
- The target group reports unhealthy targets.
- A required post-deployment smoke test fails.
