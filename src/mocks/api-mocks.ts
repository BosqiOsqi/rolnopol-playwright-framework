import type { Page, Route } from '@playwright/test';
import { env } from '@config/env';
import type { Animal, ApiEnvelope, Field, Staff } from '@src/api/types';

/**
 * Network mocks for frontend integration tests.
 * Intercepts browser requests to the Rolnopol API and answers with controlled data,
 * so the UI can be verified independently of the backend state.
 */
export class ApiMocks {
  constructor(private readonly page: Page) {}

  async fields(fields: Field[]): Promise<void> {
    await this.mockSuccess('fields', fields);
  }

  async staff(staff: Staff[]): Promise<void> {
    await this.mockSuccess('staff', staff);
  }

  async animals(animals: Animal[]): Promise<void> {
    await this.mockSuccess('animals', animals);
  }

  async serverError(endpoint: string, status = 500): Promise<void> {
    await this.page.route(this.pattern(endpoint), (route: Route) =>
      route.fulfill({
        status,
        json: { success: false, timestamp: new Date().toISOString(), error: 'Internal Server Error' },
      }),
    );
  }

  private async mockSuccess<T>(endpoint: string, data: T): Promise<void> {
    const body: ApiEnvelope<T> = { success: true, timestamp: new Date().toISOString(), data };
    // Only GET is mocked; other methods go to the real backend.
    await this.page.route(this.pattern(endpoint), (route: Route) =>
      route.request().method() === 'GET' ? route.fulfill({ json: body }) : route.fallback(),
    );
  }

  /** Matches the exact endpoint (e.g. /api/v1/fields), not its sub-paths like /api/v1/fields/assign. */
  private pattern(endpoint: string): string {
    return `**${env.apiPath}/${endpoint}`;
  }
}
