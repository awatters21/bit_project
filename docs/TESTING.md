# Testing

## Current state

There are no automated tests or test scripts in the repository yet. Jest, Supertest and React Testing Library are planned but not installed. `npm run build` verifies the React client compiles, but it is not a substitute for functional tests.

## Planned test layers

- **Unit:** validators, achievement progress/points, list-name resolution and other extracted pure business rules.
- **API integration:** Jest and Supertest against an importable Express app and isolated MongoDB test database. Cover public place browsing, signup/login/logout, profile access, saved lists, reviews, friend permissions and error responses.
- **Client:** test shared API behavior and critical responsive/mobile flows as their clients are added.
- **CI:** install from lockfile, run automated checks, and report failures on pull requests to the development branch.

Tests must use disposable test data and never connect to production Atlas. Provide test-only secrets through the test environment. A later backend extraction stage should introduce the harness before route refactors so existing behavior can be captured.
