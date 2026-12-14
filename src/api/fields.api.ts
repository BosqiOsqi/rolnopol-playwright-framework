import type { APIResponse } from '@playwright/test';
import { BaseApi } from './base.api';
import type { NewField } from './types';

export class FieldsApi extends BaseApi {
  list(): Promise<APIResponse> {
    return this.request.get(this.url('fields'), { headers: this.headers });
  }

  create(field: NewField): Promise<APIResponse> {
    return this.request.post(this.url('fields'), { headers: this.headers, data: field });
  }

  update(id: number, changes: Partial<NewField>): Promise<APIResponse> {
    return this.request.put(this.url(`fields/${id}`), { headers: this.headers, data: changes });
  }

  remove(id: number): Promise<APIResponse> {
    return this.request.delete(this.url(`fields/${id}`), { headers: this.headers });
  }
}
