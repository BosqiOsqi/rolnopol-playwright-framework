import type { UserCredentials } from '@src/api/types';
import { BasePage } from './base.page';
import { NotificationComponent } from './components/notification.component';

export class LoginPage extends BasePage {
  protected readonly path = '/login.html';

  readonly emailInput = this.byTestId('email-input');
  readonly passwordInput = this.byTestId('password-input');
  readonly submitButton = this.byTestId('login-submit-btn');
  readonly notification = new NotificationComponent(this.page);

  async login({ email, password }: UserCredentials): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
