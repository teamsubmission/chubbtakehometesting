# Chubb Claims QA Automation

Playwright + TypeScript tests for the supplied Chubb demo claims application. The suite covers login and the three-step claims wizard in the UI, plus the public BFF claims API contract.

## Quick start
1. Install Node.js 22 or later.
2. Run `npm ci`.
3. Copy `.env.example` to `.env` (the defaults use the local app ports).
4. Install the browser: `npx playwright install chromium`.
5. Ensure JDK 21 and Maven are available.
6. Run `npm test`, `npm run test:ui`, or `npm run test:api`.

## Environment
The supplied Docker Compose stack uses UI `http://localhost:3001`, BFF `http://localhost:8090`, Claims Service `http://localhost:8080`, and API path `/api/claims`. Override `BASE_URL`, `API_BASE_URL`, or `CLAIMS_API_PATH` when testing another deployment. UI test authentication uses a synthetic cookie only to exercise the client-side protected-route guard; the positive wizard test stops at review and does not create a claim.

### Local execution (Windows)
When `BASE_URL` and `API_BASE_URL` point to localhost, Playwright automatically starts the local UI, BFF, and Claims Service, waits for them to be ready, and shuts down the processes after the run. By default, it looks for `demo-app-qa-main` two directories above this project; set `DEMO_APP_ROOT` in `.env` if the archive is elsewhere. If the services are already running, Playwright reuses them.

The local contract profile uses an H2 database and synthetic claimant, and bypasses production authentication. It is for isolated test runs only. Starting the Java services skips their Java test compilation because of a pre-existing Java test compilation error; this does not skip Playwright tests. The full production-like Docker stack is not required for this local contract run.

Run `npm run typecheck` to check the TypeScript suite. See `docs/TEST_STRATEGY.md`, `docs/TEST_CASES.md`, and `docs/FINAL_SUBMISSION_STATUS.md` for scope and current verification limits.
