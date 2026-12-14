import { test as base } from '@playwright/test';
import { ApiMocks } from '@src/mocks/api-mocks';
import { FieldsDashboardPage } from '@src/pages/fields-dashboard.page';
import { LoginPage } from '@src/pages/login.page';
import { ProfilePage } from '@src/pages/profile.page';
import { RegisterPage } from '@src/pages/register.page';

export interface UiFixtures {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  profilePage: ProfilePage;
  fieldsDashboardPage: FieldsDashboardPage;
  apiMocks: ApiMocks;
}

export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  fieldsDashboardPage: async ({ page }, use) => use(new FieldsDashboardPage(page)),
  apiMocks: async ({ page }, use) => use(new ApiMocks(page)),
});
