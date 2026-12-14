import type { APIResponse } from '@playwright/test';
import { BaseApi } from './base.api';

export class UsersApi extends BaseApi {
  getProfile(): Promise<APIResponse> {
    return this.request.get(this.url('users/profile'), { headers: this.headers });
  }

  deleteAccount(): Promise<APIResponse> {
    return this.request.delete(this.url('users/profile'), { headers: this.headers });
  }
}
