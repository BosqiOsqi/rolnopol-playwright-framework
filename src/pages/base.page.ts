import type { Locator, Page } from '@playwright/test';

/**
 * Shared behaviour for every page object.
 * A page object knows its URL and exposes user-level actions and locators.
 * Assertions stay in the tests, so the same page object can serve positive and negative scenarios.
 */
export abstract class BasePage {
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  get urlPattern(): RegExp {
    return new RegExp(`${this.path.replace('.', '\\.')}$`);
  }

  protected byTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }
}
