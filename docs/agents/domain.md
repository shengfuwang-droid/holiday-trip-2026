# Domain Docs

How the engineering skills consume this repo's domain documentation when exploring or modifying the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root: defines the ubiquitous vocabulary (`Leg`, `DayPlan`, `TimelineItem`, `Place`, `BookingVault`, `TravelerGroup`, `GuideEntry`, `ActionAlert`, `SyncState`).
- **`docs/adr/`**: read Architecture Decision Records that touch the area you are about to work in.

If any optional ADR does not exist yet, proceed silently.

## File structure

Single-context repo:

```
/
├── GLOSSARY.md
├── CODING_STANDARDS.md
├── wiki/
├── docs/
│   ├── adr/
│   └── agents/
└── src/
```

## Use the glossary's vocabulary

When naming types, modules, UI props, CLI flags, tickets, or tests, use the exact domain terms defined in `GLOSSARY.md` rather than synonyms listed under `_Avoid_`.

## Flag ADR conflicts

If a proposed change contradicts an ADR in `docs/adr/`, surface the conflict explicitly rather than silently overriding it.
