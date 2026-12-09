# Test Architecture

```mermaid
flowchart TD
  QA[QA Engineer / CI] --> PW[Playwright Test Runner]
  PW --> FIX[Shared Fixtures]
  FIX --> POM[Claims Page Object]
  POM --> UI[Claims Web UI]
  PW --> API[APIRequestContext]
  API --> SVC[Claims REST API]
  UI --> SVC
  SVC --> DB[(Claims Database)]
  SVC --> MSG[Kafka / Event Stream]
  PW --> ART[HTML / JUnit Reports]
  PW --> EVID[Screenshots / Videos / Traces]
  ART --> CI[GitHub Actions Artifacts]
  EVID --> CI
```

## Components
- **Playwright Test Runner:** executes browser and API checks.
- **Shared fixtures:** provides the page object and common setup.
- **Claims Page Object:** centralizes semantic locators and UI actions.
- **Claims Web UI:** browser-facing claims application.
- **Claims REST API:** service boundary exercised using Playwright API request context.
- **Database and Kafka:** downstream dependencies shown as architectural context; not directly tested by this UI/API starter.
- **Reports and evidence:** HTML/JUnit reports, screenshots, videos, and traces uploaded by CI.

## Boundary and assumptions
The uploaded automation starter contains no claims application source, deployed URL, API contract, or credentials. UI/API components are therefore represented from the assessment brief and must be confirmed against the actual application before claiming end-to-end coverage.
