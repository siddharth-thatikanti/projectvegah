# 4. TaskBoard — Development Setup and AWS Deployment

## Prerequisites

- Ubuntu or another supported development environment.
- Git.
- Python version compatible with the repository.
- Docker Engine.
- PostgreSQL client (`psql`) for database inspection.
- AWS CLI for AWS operations.
- Access to the GitHub repository and GHCR package.

## Clone the repository

```bash
git clone https://github.com/siddharth-thatikanti/projectvegah.git
cd projectvegah
git checkout main
```

## Inspect the project before setup

```bash
ls -la
find . -maxdepth 3 -type f | sort | head -250
```

Identify the actual dependency file (`requirements.txt`, `pyproject.toml`, or equivalent), application entry point, Dockerfile, tests, and workflow files under `.github/workflows/`.

## Python environment

If the repository uses `requirements.txt`:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

If it uses another dependency manager, follow the repository's lockfile and project instructions instead.

## Configure environment

Create a local `.env` only if the application supports it. Example shape:

```env
DATABASE_URL=postgresql://DB_USER:DB_PASSWORD@DB_HOST:5432/DB_NAME
```

Use local development credentials, not production credentials. Ensure `.env` is in `.gitignore`.

## Run the application

The exact module path must be confirmed from the repository. A common FastAPI command is:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

If the FastAPI object is in another module, replace `main:app` with the correct import path.

Test the API documentation page if enabled:

```text
http://127.0.0.1:8000/docs
```

## Build and run Docker image

From the directory containing the Dockerfile:

```bash
docker build -t taskboard:local .
docker run --rm -p 8000:8000 --env-file .env taskboard:local
```

Do not bake `.env` or credentials into the image.

## AWS deployment facts

| Setting | Value |
|---|---|
| Region | `ap-southeast-2` |
| ECS cluster | `vegah-cluster` |
| ECS service | `taskboard-ecr-45fc` |
| Task family | `vegah-cluster-taskboard-ecr-45fc` |
| Container | `Main` |
| Container port | `8000` |
| Registry | GHCR |
| Image repository | `ghcr.io/siddharth-thatikanti/taskboard` |

Useful inspection commands:

```bash
aws ecs describe-services \
  --cluster vegah-cluster \
  --services taskboard-ecr-45fc \
  --region ap-southeast-2

aws ecs describe-task-definition \
  --task-definition vegah-cluster-taskboard-ecr-45fc \
  --region ap-southeast-2

aws logs tail \
  /aws/ecs/vegah-cluster/taskboard-ecr-45fc-41ad \
  --region ap-southeast-2 \
  --follow
```

## Production readiness checks

- Confirm the service desired count and running count.
- Confirm the task's container health check reports healthy.
- Confirm the load balancer target is healthy.
- Verify the real API health endpoint, not only the load balancer response.
- Verify database connectivity from the running application.
- Verify create/read/update/delete operations against test data.
- Confirm logs do not expose passwords or tokens.
