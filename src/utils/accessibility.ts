import type { AxeBuilder } from '@axe-core/playwright';
import type { TestInfo } from '@playwright/test';

type AxeResults = Awaited<ReturnType<AxeBuilder['analyze']>>;

/**
 * Attaches the full axe report to the test and returns a short, readable list of violations,
 * e.g. "label-content-name-mismatch (serious): Elements must have their visible text as part of their accessible name".
 */
export async function summarizeViolations(results: AxeResults, testInfo: TestInfo): Promise<string[]> {
  await testInfo.attach('accessibility-scan', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  return results.violations.map((violation) => `${violation.id} (${violation.impact}): ${violation.help}`);
}
