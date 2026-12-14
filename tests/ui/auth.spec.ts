import { buildUser } from '@src/data/factories';
import { expect, test } from '@src/fixtures';

test.describe('Authentication', () => {
  test(
    'new farmer can register, log in and see own profile',
    { tag: '@smoke' },
    async ({ page, registerPage, loginPage, profilePage, userRegistry }) => {
      const user = buildUser();
      userRegistry.track(user);

      await test.step('register a new account', async () => {
        await registerPage.goto();
        await registerPage.register(user);
        await expect(registerPage.notification.success).toHaveText('Registration successful!');
      });

      await test.step('get redirected to the login page and log in', async () => {
        await expect(page).toHaveURL(loginPage.urlPattern);
        await loginPage.login(user);
      });

      await test.step('profile shows the account data', async () => {
        await expect(page).toHaveURL(profilePage.urlPattern);
        await expect(profilePage.email).toHaveText(user.email);
        await expect(profilePage.displayedName).toHaveText(user.displayedName!);
      });
    },
  );

  test('login with a wrong password shows an error and keeps the user logged out', async ({
    page,
    loginPage,
    testUser,
  }) => {
    await loginPage.goto();
    await loginPage.login({ email: testUser.email, password: 'wrong-password' });

    await expect(loginPage.notification.error).toHaveText('Invalid credentials');
    await expect(page).toHaveURL(loginPage.urlPattern);
  });
});
