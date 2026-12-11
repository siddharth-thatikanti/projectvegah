# Azure assessment checklist

- [ ] Create an independent GitHub repository.
- [ ] Protect `main`; require PRs, approvals and passing CI checks.
- [ ] Build an immutable image tag from the Git commit SHA.
- [ ] Push to an independent Azure Container Registry.
- [ ] Record the image digest and promote the same digest through DEV, QAS and simulated PRD.
- [ ] Add browser-based validation that checks the hero image actually loads (HTTP success alone is not enough).
- [ ] Configure Azure Container Apps multiple-revision mode and traffic weights.
- [ ] Keep the previous healthy revision available for rollback.
- [ ] Configure liveness `/health` and readiness `/ready` probes.
- [ ] Store persistent image assets in Azure Blob Storage.
- [ ] Configure Azure Monitor logs, metrics and alerts.
- [ ] Capture test results, HTTP status codes, revision names, image digest and rollback duration.

## Scenarios to demonstrate

1. A valid HTML change goes through PR review, CI, staged deployment and controlled promotion without taking the app offline.
2. A deliberately broken/missing image is detected by a browser-level test and is not promoted to PRD.
3. A change cannot reach `main` without required review and CI checks; verify repository rules actually enforce this.
4. A failed candidate revision receives no production traffic; the healthy revision continues serving requests.
5. Roll back by changing Container Apps traffic weights to the previous healthy revision, without DNS changes.
6. Replace/redeploy the container and confirm externally stored image assets remain available.

## Important caveats

- Branch protection depends on repository plan and organization policy. Verify enforcement; a workflow file alone does not enforce approvals.
- Multiple revisions do not automatically prove blue-green deployment. Demonstrate traffic weights and which revision serves requests.
- Keep candidate traffic at zero until validation passes.
- Container local files are ephemeral; persistent uploads belong in external storage.
- The Compose PostgreSQL service is local-development only. Use a separately approved isolated cloud database for cloud tests.
