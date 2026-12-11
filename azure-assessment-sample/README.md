# TaskBoard — Azure DevOps Assessment Sample

A small sample website for an isolated DevOps proof of concept.

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Python FastAPI
- Database: PostgreSQL
- Packaging: Docker
- Local orchestration: Docker Compose

## Run locally

Install Docker Desktop, open a terminal in this directory, then run:

```bash
docker compose up --build
```

Open http://localhost:8000

API endpoints:
- `GET /health` — liveness
- `GET /ready` — database readiness
- `GET /api/tasks` — list tasks
- `POST /api/tasks` — create a task
- `PATCH /api/tasks/{id}/complete` — complete a task
- `DELETE /api/tasks/{id}` — delete a task

Run tests:

```bash
docker compose exec web pytest -q
```

## Assessment deployment outline

1. Put this project in an independent GitHub repository.
2. Protect `main`; require pull requests, approval and passing CI checks.
3. Build an immutable container image tagged with the Git commit SHA.
4. Push it to an independent Azure Container Registry (ACR).
5. Record the image digest and promote that same digest through DEV, QAS and simulated PRD.
6. Use Azure Container Apps multiple-revision mode and traffic weights for controlled promotion and rollback.
7. Keep the previous healthy revision available until the candidate passes validation.
8. Configure `/health` and `/ready` probes.
9. Store persistent uploaded images in Azure Blob Storage, not the container filesystem.
10. Use managed identity and least-privilege access where supported. Never expose storage keys or SAS tokens in browser JavaScript.

The PostgreSQL service in Compose is for local development only. For a cloud demonstration, use a separate isolated test database approved for this assessment. Do not use or modify VEGAH subscriptions, credits, infrastructure, repositories, domains, storage, credentials, code or data.

This is a learning POC, not a production-ready application. Authentication, authorization, migrations, backups, rate limiting and additional security hardening are not implemented.
CI trigger test
