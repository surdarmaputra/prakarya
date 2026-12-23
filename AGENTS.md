# Repository guidance

Prakarya: static TanStack Start web app with DIY cardboard guides and a client-only 3D viewer. UI copy is in Bahasa Indonesia by default and English under `/en` (ADR-010).

## Source of truth

The docs are the contract. Implement exactly the item(s) your task brief names. No extra scope and no silent deviation.

- Build rules (Always / Never): [docs/BUILDER.md](docs/BUILDER.md). Product and entities: [docs/PRODUCT.md](docs/PRODUCT.md). Load rating formulas and steps: [docs/LOAD-RATING.md](docs/LOAD-RATING.md). Decisions: [docs/decisions/](docs/decisions/). Feature tasks with acceptance checks: [docs/features/](docs/features/).
- Plan and progress: [docs/milestones/000-Overview.md](docs/milestones/000-Overview.md), with item ids `P<phase>-<nn>`.
- If the docs and reality disagree:
  - A clarification inside the item's intent: fix the doc in the same PR and say so in the hand-off.
  - Anything that changes an ADR, another item's scope or an entity: stop and report blocked. Accepted ADRs change only through a new ADR.
- Every PR ticks its item's checkbox in `000-Overview.md`, and only once the item is shipped and its ✓ checks pass.

## What to read

Keep context small. Read by heading, never whole files you don't need.

| When | Read |
| --- | --- |
| Always | This file; the task brief; `docs/BUILDER.md` Always / Never |
| Only what the brief cites | the named `docs/features/*.md` tasks; an ADR only when its decision is in question |
| The item touches a load-bearing Part, `structure()`, layers or `src/structure/` | `docs/LOAD-RATING.md`, by heading |
| Never unless asked | other phases' items, `docs/PRODUCT.md` slices beyond your item |

## Workspace and git

- The canonical checkout is `~/Projects/prakarya`. It stays on `main`, and nobody edits files there; the lead pulls after merges and it serves the dev server.
- Builders work in a git worktree inside it. Don't use `multica repo checkout`, and don't use the Multica task workdir for code.
  ```bash
  cd ~/Projects/prakarya && git fetch -q origin
  git worktree add .worktrees/<ISSUE-KEY> -b <type>/<issue-key-lowercase>-<slug> origin/main
  cd .worktrees/<ISSUE-KEY> && npm ci
  ```
  A feedback run reuses the existing worktree: `git -C .worktrees/<ISSUE-KEY> pull --rebase origin main` only when the lead asks for a rebase.
- Commits and PR titles follow Conventional Commits (`feat(viewer): add camera controls`). The PR body's first line is `Closes <ISSUE-KEY>`.
- The lead removes the worktree after merge: `git worktree remove .worktrees/<ISSUE-KEY>`.

## Dev server

- Port **4310** (`strictPort`, host `0.0.0.0`). It is reserved for the persistent dev server, which runs from the canonical checkout as the systemd user unit `prakarya-dev.service` and is reachable over Tailscale at `http://pisanggoreng.tail35f473.ts.net:4310` or `http://pisanggoreng:4310`. Builders never stop or restart it.
- For a browser check in a worktree, use `npm run dev -- --port 4311` (or 4312 if 4311 is busy) and stop it before ending the run.

## Verification

Run the cheapest check that proves the change, then the full gate once.

1. **While iterating:** only the tests you touched: `npx vitest run <path>`.
2. **Once, before hand-off:** `./scripts/ci.sh` from the worktree root (typecheck, unit tests, build, and tests on the built HTML). GitHub Actions runs the same script on pull requests. Report only its summary lines.
3. **Browser check:** only when the item changes a page's layout or interaction; one pass on the changed page.
4. Add a test only for behaviour the item introduces that could plausibly break. `[human]` checks are the owner's, at phase exit.
5. Keep command output short; never paste full logs.

## Quota gate

The lead and builders don't run on the Claude subscription, so they skip `claude-quota`. On a provider quota or 429 error, wait for the reset and rerun the issue; don't reassign it to another agent on the same account.

## Delivery workflow

The **owner** sets goals, approves each plan before any issue is created, and checks results on the dev server at phase exits. After that, agents run every other step without asking for approval (lead runbook: the `kickoff-software-project` skill).

- **Lead:** Homelab Dipsy Flazz (lead) owns the parent issue: reviews, merges, starts tasks by dependency and salvages stalls. It does not write product code.
- **Builders:** Homelab Dipsy Flazz (D1), Homelab Dipsy Flazz 2 (D2) and Homelab Dipsy Flazz 3 (D3). Each may run several tasks at once; tasks running together touch disjoint files. Claude agents build only when the owner asks.
- **Planning:** the `kickoff-software-project` skill: contract-first first wave, then every task whose dependencies are merged. The owner approves each plan before any issue is created; after that, no more approvals except the owner gates.
- **Hand-off:** a builder ends every run with a new top-level comment on the issue mentioning the lead (PR URL, head SHA, `./scripts/ci.sh` summary), then sets `in_review`.
- **Merge gate:** the lead reviews the local `git diff` against the brief while PR CI runs. CI green, diff matches the brief, overview tick made → squash-merge, pull the canonical checkout, remove the worktree, set the child `done` and start its dependents in the same turn. Otherwise one consolidated feedback comment to the builder.
- **Stuck** (the same error twice, or 30 minutes without progress): push WIP, comment mentioning the lead with what passes, what fails and what was tried, set `blocked`.
- **CI:** GitHub Actions stays enabled; the repo is public, so standard runners are free. PR CI runs `./scripts/ci.sh`. There is no separate slow suite.
- **Dev server:** `http://pisanggoreng.tail35f473.ts.net:4310` (systemd user unit `prakarya-dev.service`, serving `main`).
- **Owner gates (agents never do these):** Netlify and GitHub settings, credentials, paid services, and publishing an Idea before it has been physically built and load-tested. Ask on the phase parent and continue with unblocked work.
- **Phase exit:** the lead posts one comment on the parent issue mentioning the owner, with a checklist to try on the dev server.
