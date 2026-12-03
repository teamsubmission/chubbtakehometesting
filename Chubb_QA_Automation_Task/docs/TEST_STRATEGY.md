# Chubb Claims Application - Test Strategy

## Objective
Assess the supplied claims application from a user and API perspective, prioritizing protected-route behavior, claim wizard validation, service response contracts, and invalid input handling.

## Scope

### In scope
- Guest access to a protected claim route and client-side login validation.
- The three-step claim wizard: required values, documented amount/location/date/description rules, and review content.
- BFF `GET /api/claims` and `POST /api/claims` status codes, JSON shapes, and validation errors.
- Reproducible browser and API results from a reachable test environment.

### Out of scope
- Production data modification.
- Load, stress, penetration, and security certification testing.
- Direct database mutation and Kafka message verification.
- Third-party integrations not represented in the supplied environment.
- Cross-browser matrix beyond Chromium in the initial CI pipeline.

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Full application stack is unavailable | UI/API execution cannot be verified against live services | Run against the supplied local stack or an approved deployed QA environment |
| Contract-test profile bypasses production authentication and uses a synthetic claimant | Passing API checks do not prove production authentication or user provisioning | Use only an isolated local test database; verify auth separately in a deployed QA environment |
| Claim endpoints require valid authentication | Unauthorized responses can mask contract behavior | Run API checks against the BFF and Claims Service contract-test profiles |
| UI wizard uses an authentication cookie guard | Synthetic UI session does not validate real login/session security | Test auth separately in a configured environment; do not treat the cookie fixture as auth coverage |
| Successful submission writes data | Test data pollution | Current UI positive test stops at review; use isolated data for API POST tests |
| Service dependencies unavailable | Failures may be environmental | Record service readiness and distinguish environment failures from product defects |

## Test approach
1. Start the UI, BFF, and Claims Service; verify they are reachable.
2. Run UI route/login and client-side wizard scenarios.
3. Run API contract checks against the BFF with the contract-test profiles active.
4. Validate API status, headers, response shapes, and validation errors against the supplied OpenAPI contract.
5. Retain Playwright reports/traces for failures and distinguish environment failures from product defects.

## Entry criteria
- UI and API base URLs are configured and reachable.
- API contract-test profiles are active for authenticated API scenarios.
- Any real claim submission is directed to an isolated environment with approved synthetic data.

## Exit criteria
- All planned tests have an execution result.
- No unresolved critical/high defects, or risks are formally accepted.
- Failed tests are triaged with evidence.
- HTML/JUnit reports and required screenshots/videos are retained.
- Scope, exclusions, known limitations, and residual risks are documented.

## Environment and tooling
- Node.js 22 or later
- TypeScript
- Playwright Test
- Chromium
- GitHub Actions
- Supplied local ports: UI 3001, BFF 8090, Claims Service 8080.
- Contract-test service startup skips the unrelated Java test-compilation failure; it is not a substitute for the Java unit-test suite.
- CI variables: `BASE_URL`, `API_BASE_URL`, `CLAIMS_API_PATH`; never commit credentials.
