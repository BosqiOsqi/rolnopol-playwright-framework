import type { APIResponse } from '@playwright/test';
import { BaseApi } from './base.api';
import type { NewUser, UserCredentials } from './types';

export class AuthApi extends BaseApi {
  register(user: NewUser): Promise<APIResponse> {
    return this.request.post(this.url('register'), { data: user });
  }

  login(credentials: UserCredentials): Promise<APIResponse> {
    return this.request.post(this.url('login'), { data: credentials });
  }
}
