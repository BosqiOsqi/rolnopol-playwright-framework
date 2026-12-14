import { randomUUID } from 'node:crypto';
import type { NewField, NewUser } from '@src/api/types';

/**
 * Test data factories.
 * Every call returns fresh, unique data, so tests never share state and can run in parallel.
 * Pass `overrides` to set only what matters for a given test.
 */
const uniqueSuffix = (): string => randomUUID().slice(0, 8);

export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const id = uniqueSuffix();
  return {
    email: `qa.${id}@rolnopol.test`,
    password: `Pass-${id}`,
    displayedName: `QA ${id}`,
    ...overrides,
  };
}

export function buildField(overrides: Partial<NewField> = {}): NewField {
  return {
    name: `Field ${uniqueSuffix()}`,
    area: 12.5,
    ...overrides,
  };
}
