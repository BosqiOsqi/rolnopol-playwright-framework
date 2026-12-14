import type { Locator, Page } from '@playwright/test';

/** Toast notification shared by all pages (success / error / info). */
export class NotificationComponent {
  readonly success: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    this.success = page.locator('.notification.show.success .notification-message');
    this.error = page.locator('.notification.show.error .notification-message');
  }
}
