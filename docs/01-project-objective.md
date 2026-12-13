# 1. TaskBoard — Project Objective

## Objective

TaskBoard is a containerized task-management application. Its purpose is to provide an application interface and backend API for creating, storing, retrieving, updating, and managing task records using PostgreSQL as persistent storage.

The project also demonstrates a DevOps delivery workflow: source control, automated CI checks, Docker image creation, publishing to GitHub Container Registry (GHCR), and deployment to a cloud container service.

## Project goals

- Provide a reliable task-management application.
- Persist application data in PostgreSQL rather than relying on a container's writable filesystem.
- Package the backend and its runtime dependencies in a Docker image.
- Use GitHub as the source-code repository and GitHub Actions for automation.
- Build and publish versioned container images to GHCR.
- Deploy the image to AWS ECS and verify service health.
- Support a controlled migration from AWS hosting to Azure while preserving PostgreSQL data.
- Provide repeatable deployment, monitoring, and rollback procedures.

## Current technology baseline

| Area | Technology |
|---|---|
| Backend API | Python FastAPI |
| ASGI server | Uvicorn |
| Database | PostgreSQL |
| Containerization | Docker |
| Source control | Git and GitHub |
| CI/CD | GitHub Actions |
| Image registry | GHCR |
| Current runtime | AWS ECS |
| Current cloud region | `ap-southeast-2` |
| Database hosting | AWS RDS for PostgreSQL |

## Expected functional areas

The exact implemented endpoints and screens must be confirmed from the repository. Typical TaskBoard capabilities may include:

- Creating a task.
- Listing tasks.
- Viewing a task by identifier.
- Updating task details or status.
- Deleting a task.
- Persisting task records in PostgreSQL.

Do not treat this illustrative list as proof that every operation is implemented. Verify the FastAPI routes and application tests.

## Success criteria

- The application starts consistently from its Docker image.
- The application can reach PostgreSQL using environment-based configuration.
- Data remains available after a container replacement or redeployment.
- CI fails when required checks fail.
- CD deploys the exact image built by CI.
- The deployment is verified using an application health endpoint and/or real API request.
- A failed deployment can be rolled back to a known-good task definition or image.
- Database backups and a tested restore process exist.
- The Azure deployment can be validated before traffic is switched from AWS.
