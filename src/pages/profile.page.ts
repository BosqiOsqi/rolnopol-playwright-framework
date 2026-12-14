import { BasePage } from './base.page';

export class ProfilePage extends BasePage {
  protected readonly path = '/profile.html';

  readonly content = this.byTestId('profile-content');
  readonly email = this.byTestId('email-value');
  readonly displayedName = this.byTestId('displayed-name');
  readonly logoutButton = this.byTestId('logout-btn');
}
