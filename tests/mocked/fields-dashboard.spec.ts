import { expect, test } from '@src/fixtures';
import { farmMock } from '@src/mocks/farm.mock-data';

test.describe('Fields dashboard (mocked API)', () => {
  // Requesting `loggedInUser` signs a fresh user in (real session). Only data endpoints are mocked.
  test.beforeEach(async ({ loggedInUser }) => {
    test.info().annotations.push({ type: 'user', description: loggedInUser.email });
  });

  test('summary and field list are built from API data', async ({ apiMocks, fieldsDashboardPage }) => {
    await apiMocks.fields(farmMock.fields);
    await apiMocks.staff(farmMock.staff);
    await apiMocks.animals(farmMock.animals);

    await fieldsDashboardPage.goto();

    await expect(fieldsDashboardPage.totalFields).toHaveText('2');
    await expect(fieldsDashboardPage.totalArea).toHaveText('20.0');
    await expect(fieldsDashboardPage.totalStaff).toHaveText('1');
    await expect(fieldsDashboardPage.totalAnimals).toHaveText('5');
    await expect(fieldsDashboardPage.fieldCards).toHaveCount(2);
    await expect(fieldsDashboardPage.fieldCard('North Meadow')).toContainText('12.5 ha');
    await expect(fieldsDashboardPage.fieldCard('Old Orchard')).toContainText('7.5 ha');
  });

  test('user is informed when fields cannot be loaded', async ({ apiMocks, fieldsDashboardPage }) => {
    test.info().annotations.push({
      type: 'known bug',
      description: 'On HTTP 500 the list shows "No fields found." so an outage looks like an empty farm.',
    });
    test.fail();

    await apiMocks.serverError('fields');
    await fieldsDashboardPage.goto();

    await expect(fieldsDashboardPage.fieldsListMessage).toHaveText('Error loading fields.');
  });
});
