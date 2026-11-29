# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `.scratch/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/` (primary effort: `.scratch/holiday-app/`)
- The spec is `.scratch/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (see `docs/agents/triage-labels.md` for the role strings)
- Blocking dependencies are recorded on a `Blocked by:` line near the top of each issue file
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. Callers normally pass the path (for example, `.scratch/holiday-app/issues/01-data-schema-maps-and-vault.md`) or the issue number directly.

## Wayfinding & Frontier Operations

- **Frontier**: scan `.scratch/<feature-slug>/issues/` for files whose `Status:` is `ready-for-agent` and whose `Blocked by:` tickets are all `resolved` / `done`; first by number wins.
- **Claim**: set `Status: in-progress` (or `claimed`) before starting implementation work.
- **Resolve**: check off verified acceptance criteria, set `Status: done`, and record verification evidence under `## Comments` if helpful.
