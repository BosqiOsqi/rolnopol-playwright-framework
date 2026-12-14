import { expect, test } from '@src/fixtures';
import { FieldsApi } from '@src/api/fields.api';

const unauthorizedCases = [
  { title: 'no token', token: undefined, status: 401, error: 'Access token required' },
  { title: 'invalid token', token: 'not-a-real-token', status: 403, error: 'Invalid or expired token' },
];

test.describe('API authorization', () => {
  for (const { title, token, status, error } of unauthorizedCases) {
    test(`protected endpoint rejects request with ${title}`, async ({ request }) => {
      const response = await new FieldsApi(request, token).list();

      expect(response.status()).toBe(status);
      expect(await response.json()).toMatchObject({ success: false, error });
    });
  }
});
