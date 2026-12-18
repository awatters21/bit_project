# Development roadmap

## Current baseline

ExploreNI is a server-rendered-by-static-files application: Express serves HTML, CSS and browser JavaScript from `public/`; the same `server.js` contains page routes, REST-like handlers and persistence logic. MongoDB is accessed through Mongoose. The repository has no build system, automated tests, CI pipeline, deployment configuration or mobile app. See [ARCHITECTURE.md](ARCHITECTURE.md) for the reviewed functionality and issues.

## Stages

1. **Baseline and documentation (complete):** inventory the current app, record architecture, local setup, deployment assumptions and testing plan. Keep existing browser flows as the compatibility baseline.
2. **Backend hardening and API extraction:** split app creation, database startup, middleware and route modules; make startup environment-driven; use secure session configuration, validation, centralized errors and consistent JSON responses. Preserve redirects for existing form submissions while adding API-friendly auth responses.
3. **API and integration coverage:** establish Jest/Supertest, injectable app/database dependencies and isolated test data. Cover public place browsing, authentication, saved lists, reviews and access control before moving routes.
4. **Responsive web client (in progress):** retain existing page behavior and assets while improving small-screen navigation, layout and accessibility. Gradually move shared data access to the API contract.
5. **Expo mobile foundation:** add a separate Expo client, shared API configuration/client, login and place browsing. Keep platform-specific UI independent and use MapLibre-compatible native mapping after platform support is verified.
6. **Delivery and operations:** add GitHub Actions checks, environment examples, Render API and Vercel web deployment instructions, health checks and production configuration. Deploy only with owner approval.

Each stage should be independently reviewable and committed on `development/mobile-web-modernisation`. Document deferred work and migration decisions here as they arise.

## Completion criteria

- Existing browsing, search, map, place details, reviews, saved lists, profiles, achievements, friends and chat remain available or have an explicitly documented migration plan.
- Web and Expo clients can use a stable, documented API.
- Secrets are supplied through environment configuration; production sessions and cross-origin access are configured safely.
- Automated tests and CI provide repeatable checks; local and production setup are documented.
