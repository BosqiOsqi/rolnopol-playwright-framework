# Rolnopol – Playwright test automation framework

Test automation framework built from scratch for the [Rolnopol](https://github.com/jaktestowac/rolnopol) application
(farm management app with a web UI and a REST API).

**Latest test report:** https://bosqiosqi.github.io/rolnopol-playwright-framework/ (published by CI after every push to `main`).

It covers three test levels:

| Level                         | What it checks                                           | Needs a browser | Needs real backend data   |
| ----------------------------- | -------------------------------------------------------- | --------------- | ------------------------- |
| **API**                       | Business rules and authorization of the REST API         | no              | yes                       |
| **UI (E2E)**                  | Key user journeys through the real application           | yes             | yes                       |
| **Mocked (frontend integr.)** | How the UI renders and reacts to API data and API errors | yes             | no (API responses mocked) |

## Tech stack and why

| Tool                                                          | Why                                                                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Playwright Test**                                           | One runner for API and UI, built-in fixtures, auto-waiting, network mocking, parallel execution, traces and reporters. |
| **TypeScript** (strict)                                       | Typed API models and page objects catch mistakes before the run and make the code self-documenting.                    |
| **ESLint** + `typescript-eslint` + `eslint-plugin-playwright` | Catches floating promises (missing `await`), forbidden `waitForTimeout`, non web-first assertions.                     |
| **Prettier**                                                  | One code style, no style discussions in code review.                                                                   |
| **@axe-core/playwright**                                      | Automated WCAG 2.1 A/AA checks inside the same Playwright tests.                                                       |
| **dotenv**                                                    | Environment selection and local overrides without touching the code.                                                   |
| **GitHub Actions**                                            | CI-ready pipeline: quality gate first, then tests per project in parallel, reports uploaded as artifacts.              |

No extra test data libraries (e.g. Faker) were added: simple factories with a UUID suffix give unique data and keep the
dependency list short.

## Architecture

```
tests  ──uses──▶  fixtures  ──build──▶  page objects / API clients / mocks  ──read──▶  config
(what)            (setup + teardown)     (how to talk to the app)                       (where)
```

Key decisions:

1. **Layers are separated.** Tests describe business scenarios only. They do not contain selectors, URLs or HTTP
   details. Page objects and API clients know _how_ to talk to the app; config knows _where_ the app is.
2. **Page Object Model without assertions.** Page objects expose locators and user actions; assertions stay in tests,
   so one page object serves both positive and negative scenarios. Shared UI parts (toast notifications) are
   separate component objects.
3. **API clients return the raw `APIResponse`.** The test decides what to assert (status, body). A small `dataOf()`
   helper unwraps the response envelope `{ success, data, error }` used by every Rolnopol endpoint.
4. **Fixtures instead of `beforeEach` chains.** Playwright fixtures give each test exactly what it asks for
   (`testUser`, `fieldsApi`, `loginPage`, `apiMocks`…) and handle teardown. API and UI fixtures live in separate files
   and are combined with `mergeTests`.
5. **Every test creates its own data.** `testUser` registers a brand new user through the API, and teardown deletes it.
   Tests do not depend on each other or on demo accounts, so they can run fully in parallel and in any order.
6. **Fast setup through the API, real UI only where it is the subject.** Preconditions (user, session) are created via
   the API. The login form is tested once in its own UI test; other UI tests start already logged in
   (`loggedInUser` sets the session cookies).
7. **Mocks only for data, not for the session.** In mocked tests the user session is real, and only the data endpoints
   (`/fields`, `/staff`, `/animals`) are answered by `page.route()`. This lets us test UI states that are hard to get
   from a real backend, such as server errors.
8. **Known application bugs are documented, not hidden.** Tests for confirmed bugs are marked with `test.fail()` and a
   `known bug` annotation. They pass while the bug exists and will start failing (as a signal to remove the marker)
   once it is fixed.

## Project structure

```
.
├── .github/workflows/playwright.yml   # CI: quality gate + api/ui/mocked jobs, report artifacts
├── config/
│   └── env.ts                         # environments (local, ci), BASE_URL override, runtime flags
├── src/
│   ├── api/                           # API layer
│   │   ├── base.api.ts                #   base client (API prefix, auth header) + dataOf() helper
│   │   ├── auth.api.ts                #   /register, /login
│   │   ├── fields.api.ts              #   /fields CRUD
│   │   ├── users.api.ts               #   /users/profile
│   │   └── types.ts                   #   typed API models
│   ├── data/
│   │   └── factories.ts               # unique test data builders (buildUser, buildField)
│   ├── fixtures/
│   │   ├── api.fixtures.ts            # authApi, testUser, fieldsApi, userRegistry (cleanup)
│   │   ├── ui.fixtures.ts             # page objects, apiMocks
│   │   └── index.ts                   # merged `test` + loggedInUser – the only import tests need
│   ├── utils/
│   │   └── accessibility.ts           # readable axe violation list + full report attachment
│   ├── mocks/
│   │   ├── api-mocks.ts               # page.route() helpers for API responses and errors
│   │   └── farm.mock-data.ts          # static, predictable data for mocked tests
│   └── pages/
│       ├── base.page.ts
│       ├── components/notification.component.ts
│       ├── login.page.ts
│       ├── register.page.ts
│       ├── profile.page.ts
│       └── fields-dashboard.page.ts
├── tests/
│   ├── api/                           # project "api"    – no browser
│   ├── ui/                            # project "ui"     – real app, real backend
│   └── mocked/                        # project "mocked" – real UI, mocked data endpoints
├── playwright.config.ts               # projects, reporters, retries, webServer
├── eslint.config.mjs  .prettierrc.json  tsconfig.json  .env.example
```

## Test scenarios

| #   | Project | Scenario                                                                       | Why it matters                                    |
| --- | ------- | ------------------------------------------------------------------------------ | ------------------------------------------------- |
| 1   | ui      | New farmer registers, logs in and sees own data on the profile `@smoke`        | Main entry path of every user                     |
| 2   | ui      | Wrong password shows an error and the user stays on the login page             | Security and user feedback                        |
| 3   | api     | Field lifecycle: create → visible on list → update → delete `@smoke`           | Core business object of the app                   |
| 4   | api     | A farmer cannot see or update a field of another farmer                        | Data isolation between users (authorization)      |
| 5   | api     | Protected endpoint rejects a request with no token (401) / invalid token (403) | Authentication, data-driven (one test, 2 cases)   |
| 6   | api     | Field with negative area is rejected — **known bug**                           | Input validation                                  |
| 7   | mocked  | Dashboard totals and field list are built correctly from API data              | UI aggregation logic, independent of backend      |
| 8   | mocked  | User is informed when fields cannot be loaded (HTTP 500) — **known bug**       | Error handling in the UI                          |
| 9   | ui      | Login and registration pages have no WCAG 2.1 AA violations `@a11y`            | Accessibility of public pages (one test, 2 pages) |
| 10  | ui      | Profile page has no WCAG 2.1 AA violations `@a11y` — **known bug**             | Accessibility of a logged-in page                 |

### Known issues found in the application

| Area                 | Observed                                                                                  | Expected                                  |
| -------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------- |
| `POST /fields`       | Accepts `area: -5` and an empty `name`, returns 201                                       | 400 with a validation message             |
| Fields dashboard     | When `GET /fields` returns 500, the list says "No fields found." and no error shows       | An error message for the user             |
| Profile navigation   | Link shows "Welcome, {name}" but its `aria-label` is "Profile" (WCAG 2.5.3 Label in Name) | Accessible name includes the visible text |
| `DELETE /fields/:id` | Deleting a field that does not exist returns 200 (not covered by a test)                  | 404                                       |

## Getting started

Requirements: **Node.js 22+**, Git.

```bash
# 1. The application under test (in a sibling folder)
git clone https://github.com/jaktestowac/rolnopol.git
cd rolnopol && npm ci && cd ..

# 2. This framework
git clone <this repository> rolnopol-playwright-framework
cd rolnopol-playwright-framework
npm ci
npx playwright install --with-deps chromium
cp .env.example .env
```

Then choose one of two ways to provide the app:

- **Let Playwright start it (recommended):** set `APP_PATH=../rolnopol` in `.env`. Playwright starts the app with
  `NODE_ENV=test` before the tests and stops it after.
- **Run it yourself:** in the `rolnopol` folder run `NODE_ENV=test npm start` (on Windows: `set NODE_ENV=test&& npm start`)
  and leave `APP_PATH` empty. (With `APP_PATH` set and the app already running, Playwright reuses it locally.)

`NODE_ENV=test` matters: Rolnopol then restores its database to a known base state on start and disables rate limiting.

## Running tests

| Command               | What it does                               |
| --------------------- | ------------------------------------------ |
| `npm test`            | All projects (api, ui, mocked) in parallel |
| `npm run test:api`    | API tests only                             |
| `npm run test:ui`     | UI tests only                              |
| `npm run test:mocked` | Mocked frontend tests only                 |
| `npm run test:smoke`  | Tests tagged `@smoke`                      |
| `npm run test:a11y`   | Accessibility tests (`@a11y`)              |
| `npm run test:headed` | Run with a visible browser                 |
| `npm run test:debug`  | Playwright Inspector, step by step         |
| `npm run report`      | Open the last HTML report                  |
| `npm run check`       | Type check + ESLint + Prettier (CI gate)   |

### Configuration

| Variable          | Default                      | Purpose                                                              |
| ----------------- | ---------------------------- | -------------------------------------------------------------------- |
| `TEST_ENV`        | `local`                      | Environment from `config/env.ts` (`local`, `ci`)                     |
| `BASE_URL`        | per env                      | Override the app URL, e.g. a deployed instance                       |
| `APP_PATH`        | –                            | Path to a Rolnopol checkout; when set, Playwright starts the app     |
| `BROWSER_CHANNEL` | –                            | Use an installed browser instead of bundled Chromium (e.g. `chrome`) |
| `WORKERS`         | Playwright default (2 in CI) | Number of parallel workers                                           |

Adding a new environment (e.g. staging) means adding one entry in `config/env.ts`.

### Reports

- **HTML report** (`reports/html`) with steps, annotations (known bugs) and, on failure, screenshot and trace.
- **JUnit XML** (`reports/junit/results.xml`) for CI dashboards.
- **Accessibility scans**: the full axe output is attached to each a11y test as JSON; the test error lists one line per violation.
- **Trace** is kept for failed tests: `npx playwright show-trace <path>/trace.zip`. Video is recorded only in CI.

In CI every test job writes a blob report. A separate job merges them into one HTML report, uploads it as an artifact
and publishes it on GitHub Pages.

## CI

`.github/workflows/playwright.yml`:

1. **quality** job: `npm run check` (types, lint, formatting). Tests do not start if it fails.
2. **test** job, one per project (`api`, `ui`, `mocked`) running in parallel: checks out Rolnopol, installs it, and
   Playwright starts it through `webServer`. The Rolnopol version can be chosen when the workflow is started manually.
3. **report** job merges the blob reports of all test jobs into one HTML report, also when tests fail.
4. **deploy-report** job publishes that report on GitHub Pages for pushes to `main`.
5. `retries: 1` in CI separates flaky failures from real ones in the report.

## Assumptions and limitations

- Tests target the stable API `/api/v1` and a desktop Chromium browser.
- The app runs in `NODE_ENV=test`. Without it, rate limiting (100 requests per 30 s) can break parallel UI runs.
- Each test creates and deletes its own user. Tests never use the demo accounts and never reset the whole database, so
  they are safe to run in parallel against a shared instance.
- The fields dashboard has no `data-testid` attributes, so its page object uses ids and classes. Adding test ids would
  be the first improvement to request from developers.
- The scope is intentionally small (10 scenarios) to show the structure. The framework is built to add more pages,
  clients and tests without changing existing code.

## Use of AI

This solution was built with the help of an AI assistant (Claude, Anthropic), as allowed by the task.

- **AI was used for:** exploring the Rolnopol UI and API, generating the first version of the project skeleton,
  boilerplate code and documentation drafts.
- **I was responsible for:** the choice of tools and architecture, the test scenarios and their business value,
  reviewing every file, running the suite locally and in CI, and confirming the application bugs listed above.
- Commits made with AI assistance carry a `Co-Authored-By` trailer, so the history shows this openly.

## Possible next steps

- Contract tests: validate API responses against the app's OpenAPI schema (`/schema/openapi.json`).
- More browsers (Firefox, WebKit) as extra projects, and CI sharding when the suite grows.
- Accessibility checks on more pages (dashboards, forms with validation errors).
- Git hooks (husky + lint-staged) to run `npm run check` before commit.
