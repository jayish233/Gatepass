# Claude Code — closed

Claude is no longer on this project. Do not wait on it.

The backend it already built stays where it is: `apps/ingress`, `apps/worker`, `apps/api`, `packages/db`, `packages/github`, `packages/rules`, `packages/shared`. The dashboard in `app/`, `components/`, and `lib/` stays with Cursor.

Remaining work is split in the two briefs below.

| Owner | File | Takes |
|---|---|---|
| AntiGravity | `docs/assignments/antigravity.md` | Apply `docs/research/guidelines.md` to the rule files, and add the four rules that are not built yet |
| OpenCode | `docs/assignments/opencode.md` | Own the rest of the backend, and review AntiGravity's rule changes |

The original build order (ingress, worker, checks, dashboard API, fix PRs) is done. `docs/assignments/contract-gaps.md` records how the dashboard talks to `apps/api`.
