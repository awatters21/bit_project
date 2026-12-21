# Testing

## Current state

Jest and Supertest cover signup/login/logout, auth guards, saved locations, reviews, random activity selection, activity completion/history and safe redirects. `npm run build` verifies the React production bundle. Social and extended profile endpoints plus browser-level responsive interactions still need dedicated integration and UI tests.

## Remaining test layers

- **Unit:** validators, achievement progress/points, list-name resolution and other extracted pure business rules.
- **API integration:** Jest and Supertest against an importable Express app and isolated MongoDB test database. Cover public place browsing, signup/login/logout, profile access, saved lists, reviews, friend permissions and error responses.
- **Client:** test shared API behavior and critical responsive/mobile flows as their clients are added.
- **CI:** install from lockfile, run automated checks, and report failures on pull requests to the development branch.

The last verified coverage run reported 40.09% statements, 32.01% branches, 48.62% functions and 43.84% lines overall. `server.js` remains the largest coverage gap. Tests use mocked persistence models, so they verify HTTP/controller behavior but do not prove compatibility with a live MongoDB Atlas deployment.

Run tests with `npm test` or `npm run test:coverage`. Tests replace persistence models with isolated test doubles and never connect to production Atlas. Provide test-only secrets through the test environment.
