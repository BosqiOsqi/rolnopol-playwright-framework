import { mergeTests } from '@playwright/test';
import type { TestUser } from './api.fixtures';
import { test as apiTest } from './api.fixtures';
import { test as uiTest } from './ui.fixtures';

interface SessionFixtures {
  /**
   * `testUser` already signed in inside the browser.
   * Skips the login form: the session cookies are set directly, which is fast and stable.
   * The login form itself is covered by its own UI test.
   */
  loggedInUser: TestUser;
}

export const test = mergeTests(apiTest, uiTest).extend<SessionFixtures>({
  loggedInUser: async ({ context, baseURL, testUser }, use) => {
    await context.addCookies([
      { name: 'rolnopolToken', value: testUser.token, url: baseURL! },
      { name: 'rolnopolIsLogged', value: 'true', url: baseURL! },
    ]);
    await use(testUser);
  },
});

export { expect } from '@playwright/test';
export type { TestUser };
