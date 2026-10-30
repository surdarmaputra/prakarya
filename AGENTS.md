# Repository guidance

Prakarya: static TanStack Start web app with DIY cardboard guides and a client-only 3D viewer. UI copy is in Bahasa Indonesia.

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

The lead (Homelab Opus Five) runs on a Claude subscription. Pause it at 80 % so the owner keeps the rest. The builders, Homelab Dipsy Flazz and Homelab Dipsy Flazz 2, run on a separate opencode subscription and skip this gate.

- `claude-quota` exits `0` when work is allowed, `2` when the 5-hour or 7-day usage is ≥ 80 % (it prints `resume_at`), and `1` when there is no reading (treat as allowed).
- **Builders on a Claude model** (only if the owner approves one): run it at the start of the run and again before `./scripts/ci.sh`. On exit `2`: commit and push work in progress, post one comment **without mentioning anyone** (`Paused: quota <numbers>, resume_at <time>`), set the issue `blocked`, and end the run.
- **Lead:** run it on every wake before assigning, promoting or giving feedback. On exit `2`: start nothing, set a time wakeup on the phase parent for `resume_at` + 5 min, post one comment there mentioning the owner, and end the turn. On resume, set paused children back to `todo` and continue from their pushed branches.

## Delivery workflow

Roles: the **owner** sets goals and approves gates. The **lead** plans, briefs, reviews and merges, following the `work-planning` skill. A **builder** implements one sub-issue per run.

- **Planning:** one parent issue per phase, and one sub-issue per item, sized to one run and one PR. Stages follow the dependencies in `000-Overview.md`.
- **Builders:** all development goes to Homelab Dipsy Flazz and Homelab Dipsy Flazz 2, the cheaper opencode subscription. Don't assign Claude agents (Homelab Sonny Five, Homelab Haiku) unless the owner asks.
- **Parallel lanes:** at most one run per builder agent, so two at once, and only items that touch disjoint files run in parallel.
- **Builder failure** (a run errors or stalls, or two feedback rounds miss): the lead mentions the owner on the phase parent with the issue and what failed. Then it re-briefs narrower or hands the item to the other Dipsy builder.
- **Builder hand-off, every run:** the first delivery, each feedback fix and each rebase end with a **new top-level comment** on the sub-issue that mentions the lead and gives the PR URL, the head SHA, the `./scripts/ci.sh` summary lines, what changed since the last review, and any doc clarification. Then set `in_review`. A push or a thread reply without that comment does not count as done.
- **Stuck** (the same error twice, or 30 minutes without progress): push WIP, post the same kind of comment mentioning the lead with what passes, what fails and what you tried, then set `blocked`.
- **Lead review:**
  - Gate: GitHub CI green, the diff matches the brief with nothing beyond it, and the overview tick is made. Then squash-merge, `git -C ~/Projects/prakarya pull`, remove the worktree, set the sub-issue `done` and start the next stage, all in the same turn. If the merge changed `package-lock.json`, also run `npm ci` in the canonical checkout and `systemctl --user restart prakarya-dev.service`; otherwise the dev server answers 500 on the new imports.
  - Otherwise: **one** consolidated feedback comment mentioning the builder, with the cause and the fix location for each point. Then set the sub-issue `in_progress`.
  - The lead fixes nits (a missed tick, a typo) on the PR branch itself. After two feedback rounds on one item, it re-briefs narrower or splits the item.
- **Phase exit:** the lead posts one comment on the phase parent mentioning the owner, with a short checklist to try on the dev server (including the `[human]` checks), then starts the next phase.
- **Owner gates (agents never do these):** Netlify and GitHub settings, credentials, paid services, and publishing an Idea (it must be physically built and load-tested first). Ask on the phase parent and continue with unblocked work.
