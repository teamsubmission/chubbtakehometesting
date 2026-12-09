import { Page, Locator, expect } from '@playwright/test';

export type IncidentDetails = {
  incidentDate: string;
  incidentLocation: string;
  claimAmount: string;
};

export class ClaimsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly incidentDate: Locator;
  readonly incidentLocation: Locator;
  readonly locationCounter: Locator;
  readonly claimAmount: Locator;
  readonly description: Locator;
  readonly nextButton: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', {
      name: 'Submit New Claim',
      exact: true,
    });
    this.incidentDate = page.getByLabel(/When did the incident occur/i);
    this.incidentLocation = page.getByLabel(/Where did the incident occur/i);
    this.locationCounter = page.locator('#incidentLocation-counter');
    this.claimAmount = page.getByLabel(/Claim Amount/i);
    this.description = page.getByLabel(/Describe what happened/i);
    this.nextButton = page.getByRole('button', { name: 'Next', exact: true });
    this.submitButton = page.getByRole('button', {
      name: 'Submit Claim',
      exact: true,
    });
  }

  async openNewClaimWithTestSession(): Promise<void> {
    await this.page.goto('/login');
    await this.page.context().addCookies([
      {
        name: 'access_token',
        value: 'playwright-ui-test-session',
        url: new URL(this.page.url()).origin,
      },
    ]);
    await this.page.goto('/claims/new');
  }

  async expectNewClaimPage(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async fillIncidentDetails(details: IncidentDetails): Promise<void> {
    await this.incidentDate.fill(details.incidentDate);
    await this.incidentLocation.fill(details.incidentLocation);
    await this.claimAmount.fill(details.claimAmount);
  }

}
