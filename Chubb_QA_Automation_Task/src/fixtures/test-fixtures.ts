import { test as base, expect } from '@playwright/test';
import { ClaimsPage } from '../pages/ClaimsPage';
import { LoginPage } from '../pages/LoginPage';

type Fixtures = {
  claimsPage: ClaimsPage;
  loginPage: LoginPage;
};

export const test = base.extend<Fixtures>({
  claimsPage: async ({ page }, use) => {
    await use(new ClaimsPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect };
