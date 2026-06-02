# Task Plan

## Objective
- Reorganize `src/context` into a clear context-engine boundary with model, store, ingest, engine, and memory modules.

## Constraints
- Keep the change scoped to `chatbotagent`; do not touch unrelated untracked files.
- Preserve runtime behavior and public `src/context` exports.
- Avoid a framework rewrite; this is a directory and boundary cleanup over the existing context pipeline.
- Keep existing service-layer changes intact.

## Steps
- [completed] Inspect current context imports and dependency edges.
- [completed] Move context files into `model/`, `store/`, `engine/`, `memory/`, and `ingest/`.
- [completed] Add ingestion helpers for assessment, treatment plan, and pending scale tasks.
- [completed] Update imports while preserving `src/context` as the public facade.
- [completed] Run targeted context tests and full build.

## Verification
- `npm run build`
- `npx vitest run src/context/tests/contextAssembler.test.ts`

## Outcome
- Reorganized `src/context` into `model/`, `store/`, `engine/`, `memory/`, `ingest/`, and `tests/`.
- Kept `src/context/index.ts` as the public facade for app code.
- Added ingestion helpers for assessment summaries, treatment plans, and pending scale tasks.
- Updated chat, dashboard advice, tracking, and agent initialization imports to use the context facade.
- Verified with `npx vitest run src/context/tests/contextAssembler.test.ts` and `npm run build`.
- Remaining risk: there are broader existing service-layer and generated-document changes in the working tree; they were not reverted or normalized in this task.
