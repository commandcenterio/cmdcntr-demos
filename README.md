# cmdcntr-demos

[![CI](https://github.com/commandcenterio/cmdcntr-demos/actions/workflows/ci.yml/badge.svg)](https://github.com/commandcenterio/cmdcntr-demos/actions/workflows/ci.yml)

Runnable proof for the [Command Center](https://cmdcntr.io/blog) blog.

Every "here's the fix" article on our blog links to a demo in this repo. Each
demo reproduces the exact bug the article describes and proves the fix with a
passing test suite. Clone it, run it, and watch the fix hold. Then check out the
`bug/<demo>` branch and watch the same suite fail, for the real reason.

Nobody else in the "fix your AI app" space ships proof you can run. We do.

## Demos

| Demo | Article | What it proves |
| --- | --- | --- |
| [`ai-auth-boundary`](demos/ai-auth-boundary) | [Why AI-Generated Authentication Always Breaks](https://cmdcntr.io/blog/fix-ai-code/why-ai-generated-authentication-breaks) | A generated `GET /api/orders` returns everyone's data, and by-id lookups leak across users (IDOR). The fix enforces identity, ownership, and fail-closed on the server. |
| [`bolt-production-fixes`](demos/bolt-production-fixes) | [6 Bolt.new Problems That Break Apps in Production](https://cmdcntr.io/blog/ai-builder-guides/fix-bolt-new-app-6-problems) | Three of the six: env vars that fail silently, the auth boundary, and a data model with no constraints (real SQL). |
| [`vibe-to-production`](demos/vibe-to-production) | [Vibe Code to Production: The Migration Playbook](https://cmdcntr.io/blog/vibe-coding/vibe-code-to-production-migration-playbook) | Playbook step 2: pin the data model so a malformed order cannot silently corrupt the revenue report. |

## Run everything

```bash
git clone https://github.com/commandcenterio/cmdcntr-demos.git
cd cmdcntr-demos
pnpm install
pnpm test
```

Or run a single demo on its own:

```bash
cd demos/ai-auth-boundary
pnpm install
pnpm test
```

## How it is laid out

- **`main`** is the fixed state. Every demo's tests pass.
- **`bug/<demo>`** reproduces the problem. The same tests fail for the real
  reason, with nothing else changed. The diff between `bug/<demo>` and `main`
  is exactly the fix the article teaches.

CI proves both halves. A matrix job runs each demo's suite on `main` (the
passing-tests badge above), and a second job checks out each `bug/*` branch and
asserts its suite fails, so the claim "the bug is real" is itself verified in CI
without ever putting a red X on `main`.

## Stack

Node, TypeScript, and Vitest, matching the Command Center house stack. The
API-shaped demos use a small framework-agnostic handler so the code reads the
way a real Nitro route does. The data-model demo uses `better-sqlite3` so the
constraints are enforced by a real database, not simulated.

## License

MIT. Use these however you like.
