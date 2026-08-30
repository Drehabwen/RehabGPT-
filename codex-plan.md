# Task Plan

## Objective
- Close the current frontend/backend loop breakpoints without changing the broader product flow.

## Constraints
- Keep Python `:8000` as the source of `/api/integration/*` data.
- Keep Node `:8002` responsible for chatbot support, HTTP LLM calls, and WebSocket streaming.
- Avoid rewriting the context architecture; patch only the broken integration edges.

## Steps
- [completed] Inspect current implementation and confirm failure modes.
- [completed] Add the missing HTTP chatbot endpoint and shared LLM message assembly.
- [completed] Move Node-to-Python base URL into environment-backed config.
- [completed] Remove duplicate system prompt injection in the WebSocket path.
- [completed] Update stale scale integration test base URL assumptions.
- [completed] Run build and targeted tests.

## Verification
- `npm run build`
- `npx vitest run src/context/tests/contextAssembler.test.ts`
- Type-check or smoke-load the Node server entry where feasible.

## Outcome
- Added `POST /api/chatbot/chat` for non-streaming LLM calls used by daily advice and memory extraction.
- Centralized server config for `PORT` and `REHAB_API_BASE`.
- Shared LLM message assembly now prevents duplicate system prompt injection.
- Updated scale integration test defaults from Node `:8002` to Rehab Python `:8000`.
- Verified with frontend build, context assembler tests, and standalone server TypeScript checks.

## Three-End Test Plan
- [completed] Confirm running Python, Node, and Vite processes.
- [completed] Smoke-test Python `/api/integration/*`.
- [completed] Smoke-test Node `/api/chatbot/*` including the new HTTP chat route.
- [completed] Smoke-test Vite page load and proxy paths in the browser.
- [completed] Record pass/fail outcome and residual risks.

## Three-End Test Outcome
- Replaced the old `chatbotagent` Node/Vite processes on `:8002` and `:5175` with the current `RehabGPT-feat-biz` branch.
- Verified Python `:8000`, Node `:8002`, and Vite `:5175` with test patient `CODEX_E2E_JS_20260601014416`.
- Full API chain passed: assessment push/query, plan push/query, scale push/pending/submit/results, family code login, tracking submit/history.
- Node chatbot passed: health, assessment history, assessment trend, HTTP chat, and WebSocket chat.
- Vite proxy passed: app root, `/api/integration/*`, `/api/chatbot/health`, and `/api/chatbot/chat`.
- Browser smoke test loaded `http://localhost:5175/` with no console errors and showed the family-code login screen.
- Residual note: C-end record reads should use `patient_id` returned from `family/login`; `family_code` is an access credential, not a direct record query key.

## Current Task: Family Scale Task Notice

### Objective
- Make therapist-pushed scale tasks visible to parents immediately after login/home entry through a task notice modal, persistent banner, and direct path into the assigned scale.

### Constraints
- Use existing Rehab Python `/api/integration/scale/pending/{patient_id}` as the source of truth.
- Do not add real push notifications before the first gray release.
- Avoid making `patient_code` or `family_code` responsible for task authorization; use the logged-in `patient_id`.
- Do not repeatedly pop the same task after the parent dismisses it; keep an in-page pending banner until completion.

### Steps
- [completed] Inspect current scale task list, route, and store entry points.
- [completed] Load pending scales on the parent home page and sync them into context.
- [completed] Add a family task notice modal plus persistent task banner.
- [completed] Let `/scales?task={task_id}` open the exact assigned scale.
- [completed] Run build/type verification and record outcome.

### Verification
- `npm run build`
- `git diff --check`
- Browser smoke test with local Vite `:5181`, test patient `CODEX_NOTICE_TEST`, and pending scale task `SRS-22`.

### Outcome
- Implemented.
- Parent home now fetches pending scale tasks after login/home entry, refreshes them periodically, and syncs them into ChildContext.
- A new family scale task notice displays a modal for newly seen tasks and a persistent banner until all pending tasks are completed.
- Dismissing the modal records the task locally so the same task does not keep popping, while the banner remains visible.
- `立即填写` routes to `/scales?task={task_id}` and the scale center opens the exact task directly.
- Login now clears stale scale-store data when switching family access sessions.
- Verification passed:
  - `npm run build`
  - `git diff --check` with CRLF warnings only
  - Browser smoke test confirmed `/chat` requests `/api/integration/scale/pending/{patient_id}`, shows the modal/banner, and opens the SRS-22 form directly from the modal.
- Residual risk:
  - This is polling-based task visibility, not true push notification. Real WeChat/SMS/template-message delivery should remain a post-gray-release integration.

## Current Task: Parent Plan Translation Layer

### Objective
- Render therapist-pushed movement prescriptions as parent-friendly execution guidance while preserving the therapist's original plan as the source of truth.

### Constraints
- Use Python `/api/integration/plan/pending/{patient_id}` as the plan source.
- Treat `translated_plan_content` as explanatory JSON only; it cannot change actions, dosage, frequency, cautions, or safety boundaries.
- Fall back to local rule parsing when the backend response does not contain translated JSON.
- Keep family-code login and patient identity behavior unchanged.

### Steps
- [completed] Inspect current plan fetch/rendering and context ingestion paths.
- [completed] Add shared parent-plan parsing and fallback utilities.
- [completed] Render parent-friendly plan guidance on tracking and prescription pages.
- [completed] Update home action cards and context ingestion to use translated summaries.
- [completed] Run build/browser verification and record outcome.

### Verification
- `npm run build`
- Browser smoke test with local Vite `:5181`, a test patient, and a pushed treatment plan.
- `git diff --check`

### Outcome
- Implemented.
- Added `ParentPlanGuide` for the family-facing plan view: summary, estimated time, action-by-action instructions, dosage, cautions, child-resistance tips, safety stop conditions, therapist-contact triggers, and folded original prescription.
- Added shared `getParentPlanExplanation` parsing so tracking, prescription, home actions, and context ingestion use the same explanation contract.
- `PrescriptionsPage` now reads the real integration treatment-plan path instead of the stale Node prescription route.
- Browser smoke confirmed the parent guide, action cards, safety sections, and original-plan fold render without console errors.
- Residual risk:
  - The local Python service must be restarted after deploy to serve the newest backend translation fallback.

## Current Task: Scale Dispatch And Return Completion

### Objective
- Make every therapist-dispatched clinical scale render, submit, and return consistently between B-end and C-end, including `MAS`.

### Constraints
- Keep Python `/api/integration/scale/*` as the source of truth for pending/completed tasks.
- Preserve `scale_id` exactly; never normalize `MAS`, `MBI`, `Berg`, or `MMT` into `SRS-22`.
- Keep submitted payloads compatible with B-end `ScaleAssessmentData` import and radar/history rendering.
- Do not disturb unrelated dirty files or local SQLite test data.

### Steps
- [in_progress] Inspect B-end scale templates, C-end registry, C-end form, chat card, and context ingestion.
- [pending] Add a shared C-end scale definition registry for B-end supported IDs.
- [pending] Update C-end form/card submission scoring to handle all supported scale IDs.
- [pending] Preserve exact scale IDs in chatbot/context payloads.
- [pending] Run build and targeted scale-flow verification.

### Verification
- `npm run build`
- Targeted API smoke: push `MAS`, pull pending, submit, confirm pending clears, confirm `/scale/results/{session_id}` returns completed `MAS`.
- `git diff --check`

### Outcome
- Pending.
