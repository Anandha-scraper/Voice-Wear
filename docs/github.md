# GitHub workflow

Repository: `git@github.com:Anandha-scraper/Voice-Wear.git`. Frontend, backend and documentation live together.

## Branches

| Branch | Starts from | Purpose and destination |
|---|---|---|
| `main` | Stable history | Reviewed stable version |
| `develop` | `main` initially | Ongoing integration |
| `feature/<name>` | `develop` | New capability; PR into `develop` |
| `fix/<name>` | `develop` | Regular bug fix; PR into `develop` |
| `docs/<name>` | `develop` | Documentation; PR into `develop` |
| `hotfix/<name>` | `main` | Urgent fix; PR into `main`, then return to `develop` |

## Daily work

Commands are examples; no branch changes are performed by this document.

```bash
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feature/artwork-upload
# Implement related frontend, backend and documentation changes together.
git add frontend/ backend/ docs/
git commit -m "feat(customisation): add validated artwork upload"
git push -u origin feature/artwork-upload
```

Open a PR into `develop`. Explain behavior, checks and any API/schema impact; include screenshots for visual changes. Merge reviewed work after checks pass and remove its temporary branch. Promote ready work through a `develop` → `main` PR; prefer a merge commit for permanent-branch promotions so their shared history stays clear.

For an urgent fix, create `hotfix/<name>` from `origin/main`, implement and verify it, and merge its PR into main. Then create a synchronization branch from current develop, merge `origin/main` into it and open a PR back into develop. Resolve conflicts and verify against develop before merging.

Use short names such as `feature/product-catalog`, `fix/checkout-validation` and `hotfix/payment-verification`. Commit messages should describe the change, for example `fix(inventory): reject reservations above available stock`.

## Checks and protection

- Protect main/develop from force pushes and deletion; require PRs, successful checks and resolved review conversations.
- Require one reviewer when another maintainer is available. A solo developer can use written self-review and checks without an impossible second approval requirement.
- `.github/workflows/checks.yml` runs frontend lint/typecheck/build and backend lint/syntax checks. Dependency installation must succeed first.
- Generate the frontend lockfile after a successful install, then change CI to `npm ci`. Add domain tests, PostgreSQL migration/concurrency checks and critical browser journeys when implemented.
- Keep workflows read-only by default and provider credentials out of untrusted PRs. Never commit secrets or put credentials in repository URLs.
