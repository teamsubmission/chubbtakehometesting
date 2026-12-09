import { test, expect } from '../../src/fixtures/test-fixtures';

const validIncidentDetails = {
  incidentDate: '2024-01-15',
  incidentLocation: '123 Main Street, Springfield',
  claimAmount: '1250.00',
};

test.describe('Claims application - UI acceptance checks', () => {
  test('guest is redirected to login when opening a protected claim route', async ({
    page,
    loginPage,
  }) => {
    await page.goto('/claims/new');

    await expect(page).toHaveURL(/\/login\?redirect=/);
    await expect(loginPage.heading).toBeVisible();
  });

  test('login form requires valid email and password values', async ({
    page,
    loginPage,
  }) => {
    await loginPage.open();
    await loginPage.submit();

    await expect(page.getByText('Invalid email format')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
  });

  test('login rejects an invalid email before making an authentication request', async ({
    page,
    loginPage,
  }) => {
    await loginPage.open();
    let loginRequestCount = 0;
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/auth/login') {
        loginRequestCount += 1;
      }
    });
    await loginPage.email.fill('not-an-email');
    await loginPage.password.fill('unused-test-password');
    await loginPage.submit();

    await expect(page.getByText('Invalid email format')).toBeVisible();
    await expect(loginPage.heading).toBeVisible();
    expect(loginRequestCount).toBe(0);
  });

  test('new-claim wizard shows incident fields and blocks an incomplete step', async ({
    claimsPage,
  }) => {
    await claimsPage.openNewClaimWithTestSession();

    await claimsPage.expectNewClaimPage();
    await expect(claimsPage.incidentDate).toBeVisible();
    await expect(claimsPage.incidentLocation).toBeVisible();
    await expect(claimsPage.claimAmount).toBeVisible();
    await expect(claimsPage.nextButton).toBeDisabled();
  });

  test('claim amount accepts both documented range boundaries', async ({
    claimsPage,
  }) => {
    await claimsPage.openNewClaimWithTestSession();
    await claimsPage.fillIncidentDetails({
      ...validIncidentDetails,
      claimAmount: '0.01',
    });
    await expect(claimsPage.nextButton).toBeEnabled();

    await claimsPage.claimAmount.fill('1000000');
    await expect(claimsPage.nextButton).toBeEnabled();
  });

  test('claim amount below the minimum prevents advancing', async ({
    claimsPage,
    page,
  }) => {
    await claimsPage.openNewClaimWithTestSession();
    await claimsPage.fillIncidentDetails({
      ...validIncidentDetails,
      claimAmount: '0',
    });

    await expect(
      page.getByText('Claim amount must be at least $0.01'),
    ).toBeVisible();
    await expect(claimsPage.nextButton).toBeDisabled();
  });

  test('claim amount above the maximum prevents advancing', async ({
    claimsPage,
    page,
  }) => {
    await claimsPage.openNewClaimWithTestSession();
    await claimsPage.fillIncidentDetails({
      ...validIncidentDetails,
      claimAmount: '1000000.01',
    });

    await expect(
      page.getByText('Claim amount cannot exceed $1,000,000'),
    ).toBeVisible();
    await expect(claimsPage.nextButton).toBeDisabled();
  });

  test('incident location enforces its documented minimum and maximum lengths', async ({
    claimsPage,
    page,
  }) => {
    await claimsPage.openNewClaimWithTestSession();
    await claimsPage.fillIncidentDetails({
      ...validIncidentDetails,
      incidentLocation: '1234',
    });

    await expect(
      page.getByText('Location must be at least 5 characters'),
    ).toBeVisible();
    await expect(claimsPage.nextButton).toBeDisabled();

    await claimsPage.incidentLocation.fill('A'.repeat(200));
    await expect(claimsPage.locationCounter).toHaveText('200/200');
    await expect(claimsPage.nextButton).toBeEnabled();
  });

  test('future incident dates are rejected by the claim wizard', async ({
    claimsPage,
    page,
  }) => {
    await claimsPage.openNewClaimWithTestSession();
    const maximumDate = await claimsPage.incidentDate.getAttribute('max');
    if (!maximumDate) {
      throw new Error('Claim date field did not expose a maximum date.');
    }

    const futureDate = new Date(`${maximumDate}T00:00:00.000Z`);
    futureDate.setUTCDate(futureDate.getUTCDate() + 1);
    await claimsPage.fillIncidentDetails({
      ...validIncidentDetails,
      incidentDate: futureDate.toISOString().slice(0, 10),
    });

    await expect(
      page.getByText('Incident date cannot be in the future'),
    ).toBeVisible();
    await expect(claimsPage.nextButton).toBeDisabled();
  });

  test('valid claim reaches review with the entered claim details', async ({
    claimsPage,
    page,
  }) => {
    const description = 'Water damage caused by a burst kitchen pipe.';
    await claimsPage.openNewClaimWithTestSession();
    await claimsPage.fillIncidentDetails(validIncidentDetails);
    await claimsPage.nextButton.click();

    await expect(
      page.getByRole('heading', { name: 'Supporting Details' }),
    ).toBeVisible();
    await claimsPage.description.fill('too short');
    await expect(
      page.getByText('Description must be at least 10 characters'),
    ).toBeVisible();
    await expect(claimsPage.nextButton).toBeDisabled();

    await claimsPage.description.fill(description);
    await claimsPage.nextButton.click();
    await expect(
      page.getByRole('heading', { name: 'Review Your Claim' }),
    ).toBeVisible();

    await expect(
      page.getByText(validIncidentDetails.incidentLocation, { exact: true }),
    ).toBeVisible();
    await expect(page.getByText('$1,250.00', { exact: true })).toBeVisible();
    await expect(page.getByText(description, { exact: true })).toBeVisible();
    await expect(claimsPage.submitButton).toBeEnabled();
  });
});
