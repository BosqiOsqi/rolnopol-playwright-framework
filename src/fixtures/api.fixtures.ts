import { test as base, expect } from '@playwright/test';
import { AuthApi } from '@src/api/auth.api';
import { dataOf } from '@src/api/base.api';
import { FieldsApi } from '@src/api/fields.api';
import type { AuthData, NewUser, UserCredentials } from '@src/api/types';
import { UsersApi } from '@src/api/users.api';
import { buildUser } from '@src/data/factories';

export interface TestUser extends NewUser {
  id: number;
  token: string;
}

export interface UserRegistry {
  /** Remembers a user created during the test, so it is deleted afterwards. */
  track(credentials: UserCredentials): void;
}

export interface ApiFixtures {
  authApi: AuthApi;
  userRegistry: UserRegistry;
  /** A fresh user registered through the API, unique for every test. */
  testUser: TestUser;
  /** Fields API authenticated as `testUser`. */
  fieldsApi: FieldsApi;
}

export const test = base.extend<ApiFixtures>({
  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },

  userRegistry: async ({ authApi, request }, use) => {
    const users: UserCredentials[] = [];
    await use({ track: (credentials) => users.push(credentials) });

    // Teardown: remove every user created by the test.
    for (const credentials of users) {
      const login = await authApi.login(credentials);
      if (login.ok()) {
        const { token } = await dataOf<AuthData>(login);
        await new UsersApi(request, token).deleteAccount();
      }
    }
  },

  testUser: async ({ authApi, userRegistry }, use) => {
    const user = buildUser();
    const response = await authApi.register(user);
    expect(response.status(), 'test user should be registered').toBe(201);
    const { user: created, token } = await dataOf<AuthData>(response);
    userRegistry.track(user);

    await use({ ...user, id: created.id, token });
  },

  fieldsApi: async ({ request, testUser }, use) => {
    await use(new FieldsApi(request, testUser.token));
  },
});
