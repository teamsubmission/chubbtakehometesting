import { test, expect } from '@playwright/test';

const apiBaseURL = process.env.API_BASE_URL || 'http://localhost:8090';
const apiPath = process.env.CLAIMS_API_PATH || '/api/claims';
const claimsEndpoint = new URL(apiPath, apiBaseURL).toString();
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const dateTimePattern = /^\d{4}-\d{2}-\d{2}T/;

const validClaim = {
  incidentDate: '2024-01-15',
  incidentLocation: '123 Main Street, Springfield',
  description: 'Water damage caused by a burst kitchen pipe.',
  claimAmount: 1250,
};

function expectProblemDetail(body: unknown, status: number): void {
  expect(body).toEqual(
    expect.objectContaining({
      type: expect.any(String),
      title: expect.any(String),
      status,
      detail: expect.any(String),
    }),
  );
}

function expectClaimResponse(body: unknown): void {
  expect(body).toEqual(
    expect.objectContaining({
      claimId: expect.stringMatching(uuidPattern),
      userId: expect.stringMatching(uuidPattern),
      incidentDate: expect.stringMatching(datePattern),
      incidentLocation: expect.any(String),
      description: expect.any(String),
      claimAmount: expect.any(Number),
      status: 'SUBMITTED',
      createdAt: expect.stringMatching(dateTimePattern),
      updatedAt: expect.stringMatching(dateTimePattern),
    }),
  );
}

test.describe('Claims API - contract and negative checks', () => {
  test('GET claims returns a JSON array matching the summary schema', async ({
    request,
  }) => {
    const response = await request.get(claimsEndpoint);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/application\/json/i);
    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);

    for (const claim of body) {
      expect(claim).toEqual(
        expect.objectContaining({
          claimId: expect.stringMatching(uuidPattern),
          incidentDate: expect.stringMatching(datePattern),
          description: expect.any(String),
          claimAmount: expect.any(Number),
          status: expect.any(String),
          createdAt: expect.stringMatching(dateTimePattern),
        }),
      );
      expect(claim.description.length).toBeLessThanOrEqual(100);
    }
  });

  test('POST valid claim creates a response matching the claim schema', async ({
    request,
  }) => {
    const response = await request.post(claimsEndpoint, { data: validClaim });

    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toMatch(/application\/json/i);
    const body = await response.json();
    expectClaimResponse(body);
    expect(body).toMatchObject({
      incidentDate: validClaim.incidentDate,
      incidentLocation: validClaim.incidentLocation,
      description: validClaim.description,
      claimAmount: validClaim.claimAmount,
    });
  });

  test('POST empty claim body returns a validation problem detail', async ({
    request,
  }) => {
    const response = await request.post(claimsEndpoint, { data: {} });

    expect(response.status()).toBe(400);
    expect(response.headers()['content-type']).toMatch(/json/i);
    expectProblemDetail(await response.json(), 400);
  });

  test('POST claim with an out-of-range amount is rejected', async ({
    request,
  }) => {
    const response = await request.post(claimsEndpoint, {
      data: { ...validClaim, claimAmount: 0 },
    });

    expect(response.status()).toBe(400);
    expectProblemDetail(await response.json(), 400);
  });

  test('POST claim missing its required description is rejected', async ({
    request,
  }) => {
    const claimWithoutDescription = {
      incidentDate: validClaim.incidentDate,
      incidentLocation: validClaim.incidentLocation,
      claimAmount: validClaim.claimAmount,
    };
    const response = await request.post(claimsEndpoint, {
      data: claimWithoutDescription,
    });

    expect(response.status()).toBe(400);
    expectProblemDetail(await response.json(), 400);
  });
});
