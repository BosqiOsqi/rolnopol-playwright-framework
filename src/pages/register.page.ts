import type { NewUser } from '@src/api/types';
import { BasePage } from './base.page';
import { NotificationComponent } from './components/notification.component';

export class RegisterPage extends BasePage {
  protected readonly path = '/register.html';

  readonly emailInput = this.byTestId('email-input');
  readonly displayNameInput = this.byTestId('display-name-input');
  readonly passwordInput = this.byTestId('password-input');
  readonly submitButton = this.byTestId('register-submit-btn');
  readonly notification = new NotificationComponent(this.page);

  async register(user: NewUser): Promise<void> {
    await this.emailInput.fill(user.email);
    if (user.displayedName) {
      await this.displayNameInput.fill(user.displayedName);
    }
    await this.passwordInput.fill(user.password);
    await this.submitButton.click();
  }
}
