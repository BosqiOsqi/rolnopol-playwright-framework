import { expect, test } from '@src/fixtures';
import { summarizeViolations } from '@src/utils/accessibility';

const publicPages = [
  { name: 'login', path: '/login.html' },
  { name: 'registration', path: '/register.html' },
];

test.describe('Accessibility (WCAG 2.1 AA)', { tag: '@a11y' }, () => {
  for (const { name, path } of publicPages) {
    test(`${name} page has no detectable WCAG violations`, async ({ page, makeAxeBuilder }, testInfo) => {
      await page.goto(path);

      const results = await makeAxeBuilder().analyze();

      expect(await summarizeViolations(results, testInfo)).toEqual([]);
    });
  }

  test('profile page has no detectable WCAG violations', async ({
    loggedInUser,
    profilePage,
    makeAxeBuilder,
  }, testInfo) => {
    testInfo.annotations.push({
      type: 'known bug',
      description:
        'Navigation link shows "Welcome, <name>" but its aria-label is "Profile" (WCAG 2.5.3 Label in Name, axe: label-content-name-mismatch).',
    });
    test.fail();

    await profilePage.goto();
    await expect(profilePage.email).toHaveText(loggedInUser.email);

    const results = await makeAxeBuilder().analyze();

    expect(await summarizeViolations(results, testInfo)).toEqual([]);
  });
});
