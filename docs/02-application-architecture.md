# 2. TaskBoard — Application and Delivery Architecture

## Application architecture

The confirmed backend stack is FastAPI + Uvicorn + PostgreSQL, packaged as a Docker container.

```text
Client / Browser
      |
      v
HTTPS endpoint / Load balancer
      |
      v
TaskBoard API container
FastAPI served by Uvicorn
      |
      v
PostgreSQL database
      |
      v
Persistent database storage
```

The API container listens on port `8000` in the known ECS deployment. The database listens on PostgreSQL port `5432`.

## Request flow

1. A client sends an HTTP or HTTPS request to the application endpoint.
2. The load balancer routes the request to a healthy application target.
3. FastAPI receives the request and runs the matching route handler.
4. The backend reads from or writes to PostgreSQL.
5. The API returns the response to the client.

The actual route paths, authentication mechanism, ORM, connection-pool configuration, and schema must be checked in the repository.

## CI/CD architecture

```text
Developer
   |
   | git push / pull request
   v
GitHub repository (main)
   |
   v
GitHub Actions CI
   |-- source validation / tests
   |-- dependency or security checks (as configured)
   |-- Docker build
   |-- publish image to GHCR
   |
   v
GitHub Container Registry
   |
   v
GitHub Actions CD
   |-- authenticate to AWS
   |-- retrieve current ECS task definition
   |-- set new GHCR image
   |-- register new task definition revision
   |-- update ECS service
   |-- wait for service stability
   |-- verify health
   |-- rollback on failure
   |
   v
AWS ECS service -> load balancer -> domain
```

## Confirmed deployment identifiers

- ECS cluster: `vegah-cluster`
- ECS service: `taskboard-ecr-45fc`
- Task definition family: `vegah-cluster-taskboard-ecr-45fc`
- Container name in task definition: `Main`
- Container port: `8000`
- Region: `ap-southeast-2`
- Image repository: `ghcr.io/siddharth-thatikanti/taskboard`

## Important design principles

- Keep the database outside the application container.
- Keep secrets outside the image and Git repository.
- Use immutable image tags, preferably the Git commit SHA, for deployment traceability.
- Keep CI responsible for building and publishing; CD should deploy the image produced by CI.
- Add a health endpoint and configure ECS container/load-balancer health checks against the real application.
- Keep application and database networking private wherever possible.
- Treat schema changes as a separate release concern; rolling back a container does not automatically reverse database migrations.
