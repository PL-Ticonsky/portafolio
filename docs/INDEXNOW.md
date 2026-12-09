# IndexNow

Canonical URL: https://www.ticonsky.dev/

Public verification file: /9abe1251cfd5443da852d678b405c5a2.txt (UTF-8 key with final LF).

## Production automation

[`.github/workflows/indexnow.yml`](../.github/workflows/indexnow.yml) listens to the existing Vercel commit status (context Vercel, success), not push. The integration was observed publishing this status for e83dffc, b556af7 and 7d8b2a8.

Only the current main commit with a successful status from the expected Vercel project is eligible. The workflow verifies HTTP 200 and the public key on the canonical domain, then compares the static runtime files in `src/` and `assets/`, along with the homepage, robots file and sitemap, to main using Git blob hashes. A preview, an old commit, a domain still serving old bytes, a redirect or an HTTP error cannot pass these checks. It sends only the indexable homepage, never a preview URL.

A content fingerprint excludes docs, workflows, tests and the key. Before POST, the workflow reads successful runs and confirms an accepted submission step for the same content fingerprint. This requires only actions: read and does not depend on writable caches. Deduplication depends on retained Actions history; deleting or expiring that history can permit another submission. The scan is bounded to 1,000 successful runs and fails safely if that limit is reached. Runs are serialized. No IndexNow POST retries are made, including on ambiguous timeouts. Inspect logs before retrying.

The first successful run performs the initial POST to https://api.indexnow.org/indexnow. Logs record the production checks and exact API status. HTTP 200 means received; 202 means received with key validation pending. Neither confirms Bing indexing. Errors fail the run and do not count as accepted submissions.

Manual fallback: GitHub Actions → IndexNow after production → Run workflow → main. All deployment and content checks still apply. An existing accepted run for unchanged content still suppresses duplicates.

Permissions: contents: read and actions: read, no external secrets, no paid service. The workflow executes no repository code. If the site later uses a build pipeline, transformed assets or multiple indexable pages, update the verification and URL mapping before relying on this static-site workflow.

## Verified setup result

Initial run 47725206707 verified the key with HTTP 200 and all 83 production files, then received IndexNow HTTP 202. The first cache-based deduplication attempt could not save its receipt because status-event cache writes were denied. Documentation deployment run 47725275268 consequently sent one additional accepted POST before the history-based fix. No automatic POST retries were used. The workflow now checks accepted run history before sending.

## Synchronize the existing local commit safely

The local terminal was unavailable during integration. Remote commit b556af7 adds the same file and final LF as local 879919e; main retains SEO commit e83dffc.

First run git status. Commit or stash any uncommitted work before rebasing. Preserve the original local commit:

```bash
git branch respaldo-indexnow-879919e 879919e
git fetch origin
git rebase origin/main
git status
git log -5 --oneline
```

Git should skip the equivalent IndexNow patch already present upstream. Do not cherry-pick 879919e again. If a conflict appears, inspect it; use git rebase --abort to return safely if uncertain. Restore any stash only after the rebase succeeds. If no other local commits remain, the branch is synchronized and needs no push. If other local commits remain, review them before a normal git push origin main. Never force push or reset destructively.
