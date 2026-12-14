import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '@config/env';
import type { ApiEnvelope } from './types';

/**
 * Base class for all API clients.
 * Knows the API prefix and how to authenticate; concrete clients only describe endpoints.
 * Methods return the raw APIResponse so tests decide what to assert (status, body, headers).
 */
export abstract class BaseApi {
  constructor(
    protected readonly request: APIRequestContext,
    protected readonly token?: string,
  ) {}

  protected url(path: string): string {
    return `${env.apiPath}/${path}`;
  }

  protected get headers(): Record<string, string> {
    return this.token ? { token: this.token } : {};
  }
}

/** Reads the envelope and returns its `data`, failing loudly if the call was not successful. */
export async function dataOf<T>(response: APIResponse): Promise<T> {
  const body = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok() || !body.success || body.data === undefined) {
    throw new Error(`Expected a successful response, got ${response.status()}: ${JSON.stringify(body)}`);
  }
  return body.data;
}
