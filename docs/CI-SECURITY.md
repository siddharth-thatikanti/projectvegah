# GitHub Actions CI – Security and Build Pipeline

## 1. Overview

The TaskBoard project uses GitHub Actions to automate application testing, security scanning, and Docker image building.

The pipeline helps identify security vulnerabilities, exposed secrets, insecure code, and dependency issues before changes are merged into the main branch.

## 2. Workflow Triggers

The CI pipeline executes on:

- Push to any branch.
- Pull requests targeting the main branch.
- Manual execution through GitHub Actions.

## 3. Security Tools

| Tool | Purpose |
|---|---|
| Gitleaks | Detects accidentally exposed secrets and credentials. |
| Bandit | Identifies security issues in Python code. |
| pip-audit | Checks Python dependencies for known vulnerabilities. |
| Hadolint | Validates Dockerfile best practices. |
| Trivy | Scans dependencies, filesystem configurations, secrets, and container images. |

## 4. Application Testing

Pytest executes automated application tests to validate application functionality.

The pipeline stops if tests fail.

## 5. Docker Image Build

After application tests pass, Docker builds the TaskBoard application image using the current Git commit SHA as its tag.

## 6. Container Image Security

Trivy scans the generated Docker image for HIGH and CRITICAL vulnerabilities.

The pipeline fails when vulnerabilities matching the configured severity and exit-code settings are detected.

## 7. Pipeline Execution Flow

1. Checkout repository.
2. Configure Python environment.
3. Install application dependencies.
4. Scan for exposed secrets.
5. Perform Python security analysis.
6. Audit dependencies.
7. Validate Dockerfile.
8. Scan filesystem.
9. Execute application tests.
10. Build Docker image.
11. Scan Docker image.
12. Generate build summary.

## 8. Failure Handling

If a mandatory security scan or application test fails, subsequent steps are stopped.

Developers must investigate the failure, fix the issue, and push the corrected changes.

## 9. Expected Outcome

The pipeline provides automated security validation, application testing, and container build verification before deployment.

**Note:** GitHub branch protection rules must also be configured separately to prevent merging pull requests when required CI checks fail.
