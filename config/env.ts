import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(import.meta.dirname, '..', '.env'), quiet: true });

/**
 * Test environments. Each entry describes WHERE the application lives.
 * Adding a new environment (e.g. staging) means adding one entry here.
 * Runner settings (workers, retries) live in playwright.config.ts.
 */
const ENVIRONMENTS = {
  local: {
    baseURL: 'http://localhost:3000',
    apiPath: '/api/v1',
  },
  ci: {
    baseURL: 'http://localhost:3000',
    apiPath: '/api/v1',
  },
} as const;

export type EnvName = keyof typeof ENVIRONMENTS;

function resolveEnvName(): EnvName {
  const name = process.env.TEST_ENV ?? 'local';
  if (!(name in ENVIRONMENTS)) {
    throw new Error(`Unknown TEST_ENV "${name}". Available: ${Object.keys(ENVIRONMENTS).join(', ')}`);
  }
  return name as EnvName;
}

const envName = resolveEnvName();

export const env = {
  name: envName,
  /** BASE_URL from .env / shell wins over the default for the selected environment. */
  baseURL: process.env.BASE_URL ?? ENVIRONMENTS[envName].baseURL,
  apiPath: ENVIRONMENTS[envName].apiPath,
};

export const runtime = {
  isCI: Boolean(process.env.CI),
  /** Optional path to a local Rolnopol checkout. When set, Playwright starts the app itself. */
  appPath: process.env.APP_PATH,
  /** Optional browser channel, e.g. "chrome" to use an installed Google Chrome. */
  browserChannel: process.env.BROWSER_CHANNEL || undefined,
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : undefined,
};
