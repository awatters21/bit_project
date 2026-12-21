# Architecture

## Existing application

`server.js` is currently both the Express application and process entry point. It connects to MongoDB using Mongoose, then listens on port 3000. It serves the static site in `public/` and defines most `/api` handlers inline. `routes/places.js` and `routes/login.js` are not mounted; `routes/review.js` references undefined app/model variables and is not usable as a module. Browser code calls same-origin endpoints with `fetch`.

The React/Vite UI in root `index.html` and `src/` serves home, discovery, saved, profile, account, map and place routes. MapLibre GL JS is bundled from the project dependency and receives its public style URL from `GET /api/map-config`. Place detail and review interactions use the same API services as other React pages. The expanded community profile remains in `public/profilepage.html` while its edit, achievements and friend-chat workflows are migrated. Vite proxies API, auth and legacy redirect requests to Express during development; Express serves the React `dist/` build when present.

## Data and authentication

- `User`: username, password hash, profile fields, saved place/list references, recent views, authored reviews, achievements, friends and friend requests.
- `Place`: activity details and GeoJSON Point coordinates with a 2dsphere index.
- `Review`: place reference, display name, rating, comment and timestamps.
- `Conversation`: two participant references and embedded messages.

Signup hashes passwords with bcrypt and login compares hashes. Authentication is a server-side Express session stored in MongoDB through connect-mongo (except isolated tests); the session secret is loaded from `.env`/process environment, with a development-only fallback and a required production value. Cookies are httpOnly, sameSite=lax, and secure in production. The browser app relies on same-origin session cookies. A token flow for independent native clients has not been implemented.

## Target direction

Keep a Node/Express REST API as the shared boundary for React web and Expo clients. Separate server startup from an importable Express app, group handlers by resource, validate inputs and return predictable JSON/error shapes. Use MongoDB Atlas through `MONGO_URI`. Keep web and mobile clients separate from backend deployment; configure API base URLs per environment. Preserve existing resource concepts and migrate incrementally. Evaluate a production session store for web and a token-based strategy for mobile before implementing cross-origin clients. MapLibre integration must account for differences between web GL and native Expo support.

## Known debt and risks

- Monolithic `server.js` mixes routing, data access, business rules and startup.
- Unmounted route files are stale/broken; review route uses undefined identifiers and has malformed structure.
- Route-level async error handling and validation are inconsistent; some handlers accept invalid IDs or missing user records.
- CSRF protection and rate limiting need production review.
- Session records use MongoDB, but production replicas, TTL behavior and cookie settings still need deployment-level verification.
- Static server uses a relative `public` path and fixed port; configuration is not environment-specific.
- API route integration tests cover authentication, saved data, reviews and activity completion, but several social and profile routes remain outside test coverage. No Expo client exists.
- Review creation and the user history update are sequential writes without a Mongo transaction; a database error between them can leave partial history.
