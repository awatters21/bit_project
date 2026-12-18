# Testing

## Current state

Jest is configured for unit tests. Current coverage exercises signup validation and safe post-auth redirect paths. Supertest is installed but no integration tests exist yet. `npm run build` verifies the React client compiles, but it is not a substitute for functional tests.

## Planned test layers

- **Unit:** validators, achievement progress/points, list-name resolution and other extracted pure business rules.
- **API integration:** Jest and Supertest against an importable Express app and isolated MongoDB test database. Cover public place browsing, signup/login/logout, profile access, saved lists, reviews, friend permissions and error responses.
- **Client:** test shared API behavior and critical responsive/mobile flows as their clients are added.
- **CI:** install from lockfile, run automated checks, and report failures on pull requests to the development branch.

Run tests with `npm test`. Tests must use disposable test data and never connect to production Atlas. Provide test-only secrets through the test environment. A later backend extraction stage should introduce an importable app and isolated MongoDB test database before route integration tests are added.
