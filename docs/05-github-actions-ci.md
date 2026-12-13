# 5. TaskBoard — GitHub Actions CI Workflow

## Purpose

The CI workflow validates the repository, builds the TaskBoard container image, and publishes it to GitHub Container Registry (GHCR). The CD workflow should deploy the exact image produced by CI.

Repository: `siddharth-thatikanti/projectvegah`  
Primary branch: `main`  
Image: `ghcr.io/siddharth-thatikanti/taskboard`

## Expected triggers

- Pull requests targeting `main`: run validation and tests.
- Pushes to `main`: run validation, build, and publish.
- Optional manual dispatch: useful for controlled rebuilds.

## Recommended job responsibilities

| Job / stage | Function |
|---|---|
| Checkout | Checks out the repository revision being tested. |
| Set up Python | Installs the Python runtime compatible with the application. |
| Install dependencies | Installs locked or declared application dependencies. |
| Lint / static checks | Checks code quality if configured (for example Ruff). |
| Unit tests | Runs automated tests and fails CI if tests fail. |
| Dependency/security checks | Scans dependencies or source using the tools actually configured in the workflow. |
| Docker build | Builds the production container image from the repository Dockerfile. |
| Image metadata | Creates traceable tags, including the full commit SHA and optionally `latest`. |
| GHCR login | Authenticates to GitHub Container Registry using GitHub Actions permissions or a configured token. |
| Push image | Publishes the image tags to GHCR after required checks pass. |
| Output digest | Records the immutable image digest for downstream deployment. |

The table describes the intended pipeline responsibilities. Check the actual workflow YAML to confirm which scanners, linters, and tests are currently configured.

## Image tagging rule

Recommended tags:

```text
ghcr.io/siddharth-thatikanti/taskboard:<full-commit-sha>
ghcr.io/siddharth-thatikanti/taskboard:latest
```

The commit-SHA tag is the deployment identity. `latest` is a convenience tag and should not be the only release identifier.

A previously encountered failure was `manifest unknown` when CD requested a SHA tag that CI had not pushed. Prevent this by making CI and CD use the same tag convention and verifying the manifest before deployment.

## Permissions and secrets

For a public package or GitHub Actions package publishing, configure the minimum required permissions. A typical workflow may need:

```yaml
permissions:
  contents: read
  packages: write
```

Do not print tokens in logs. If the package is private, ensure the deployment workflow has read access to the GHCR package. Use a narrowly scoped credential where required.

## CI acceptance criteria

- CI checks out the intended commit.
- Tests and required checks pass before publishing.
- The Docker build succeeds.
- The SHA tag is pushed to GHCR.
- The published manifest can be inspected.
- CI exposes the image tag or digest to CD.
- A failed validation or build prevents deployment.

## Suggested verification commands

```bash
docker manifest inspect ghcr.io/siddharth-thatikanti/taskboard:<commit-sha>
```

Check workflow run details in GitHub → Actions. Keep CI and CD tag values aligned.
