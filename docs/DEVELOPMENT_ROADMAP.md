# Development roadmap

## Current baseline

ExploreNI is transitioning from Express-served static pages to a React/Vite web client. React routes now cover home, discovery, saved places, profile and account; the existing MapLibre map and detailed place/review pages remain on styled legacy routes. The server and data layer remain monolithic. See [ARCHITECTURE.md](ARCHITECTURE.md) for functionality and known issues.

## Stages

1. **Baseline and documentation (complete):** inventory the current app, record architecture, local setup, deployment assumptions and testing plan. Keep existing browser flows as the compatibility baseline.
2. **Backend hardening and API extraction:** split app creation, database startup, middleware and route modules; make startup environment-driven; use secure session configuration, validation, centralized errors and consistent JSON responses. Preserve redirects for existing form submissions while adding API-friendly auth responses.
3. **API and integration coverage:** establish Jest/Supertest, injectable app/database dependencies and isolated test data. Cover public place browsing, authentication, saved lists, reviews and access control before moving routes.
4. **Responsive web client (in progress):** React home, discovery, saved, profile and account pages now share a responsive shell and API session. The MapLibre map and detailed place/review view remain on legacy pages with the refreshed visual system. Continue moving those views and their features to React.
5. **Expo mobile foundation:** add a separate Expo client, shared API configuration/client, login and place browsing. Keep platform-specific UI independent and use MapLibre-compatible native mapping after platform support is verified.
6. **Delivery and operations:** add GitHub Actions checks, environment examples, Render API and Vercel web deployment instructions, health checks and production configuration. Deploy only with owner approval.

Each stage should be independently reviewable and committed on `development/mobile-web-modernisation`. Document deferred work and migration decisions here as they arise.

## Completion criteria

- Existing browsing, search, map, place details, reviews, saved lists, profiles, achievements, friends and chat remain available or have an explicitly documented migration plan.
- Web and Expo clients can use a stable, documented API.
- Secrets are supplied through environment configuration; production sessions and cross-origin access are configured safely.
- Automated tests and CI provide repeatable checks; local and production setup are documented.
