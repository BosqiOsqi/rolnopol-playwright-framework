import type { Locator } from '@playwright/test';
import { BasePage } from './base.page';

/** "Staff & Fields Management" page. The app has no data-testid here, so ids and classes are used. */
export class FieldsDashboardPage extends BasePage {
  protected readonly path = '/staff-fields-main.html';

  readonly totalFields = this.page.locator('#totalFields');
  readonly totalStaff = this.page.locator('#totalStaff');
  readonly totalAnimals = this.page.locator('#totalAnimals');
  readonly totalArea = this.page.locator('#totalArea');
  readonly fieldCards = this.page.locator('#fieldsList > li.field-card');
  readonly fieldsListMessage = this.page.locator('#fieldsList > li:not(.field-card)');

  fieldCard(name: string): Locator {
    return this.fieldCards.filter({ hasText: name });
  }
}
