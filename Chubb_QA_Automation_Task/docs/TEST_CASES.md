# Test Cases

These scenarios are based on the supplied demo app's UI schemas, labels, and BFF OpenAPI contract. API cases require both services to be running with their contract-test profiles.

| ID | Type | Scenario | Test data | Expected result |
|---|---|---|---|---|
| UI-001 | Negative | Open protected route as guest | `/claims/new`, no auth cookie | Redirect to `/login` |
| UI-002 | Negative | Submit empty login form | Empty email and password | Client validation errors appear |
| UI-003 | Negative | Submit malformed login email | `not-an-email` | Email validation appears; form stays on login |
| UI-004 | Positive | Open claim wizard with test session | Synthetic `access_token` cookie | Claim form and incident fields are visible |
| UI-005 | Positive | Enter minimum and maximum claim amounts | `$0.01`, `$1,000,000` | Wizard allows progression |
| UI-006 | Negative | Enter amount below minimum | `0` | Validation appears and progression is blocked |
| UI-007 | Negative | Enter amount above maximum | `$1,000,000.01` | Validation appears and progression is blocked |
| UI-008 | Boundary | Validate incident-location lengths | 4 and 200 characters | Minimum is rejected; maximum is accepted |
| UI-009 | Negative | Enter future incident date | One day after field's max date | Validation appears and progression is blocked |
| UI-010 | Positive | Complete wizard through review | Valid incident details and description | Review shows entered values; submit action is enabled |
| API-001 | Positive | Retrieve claims | `GET /api/claims` | 200 JSON array matching claim summary schema |
| API-002 | Positive | Create valid claim | Required fields with valid values | 201 JSON claim response matching schema |
| API-003 | Negative | Create claim with empty body | `{}` | 400 ProblemDetail |
| API-004 | Negative | Submit amount below allowed range | `claimAmount: 0` | 400 ProblemDetail |
| API-005 | Negative | Omit required description | Otherwise valid request | 400 ProblemDetail |

## Test data
- Invalid email: `not-an-email`
- Positive amount: `1250.00`
- Claim date: `2024-01-15` (past date for reproducible service checks)
- Synthetic location and description values are defined in the Playwright specs.
- Empty body: `{}`
- API POST tests create records in the configured service environment; use an isolated test database.
