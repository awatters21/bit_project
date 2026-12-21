# Architecture

## Existing application

`server.js` is currently both the Express application and process entry point. It connects to MongoDB using Mongoose, then listens on port 3000. It serves the static site in `public/` and defines most `/api` handlers inline. `routes/places.js` and `routes/login.js` are not mounted; `routes/review.js` references undefined app/model variables and is not usable as a module. Browser code calls same-origin endpoints with `fetch`.

The React/Vite UI in root `index.html` and `src/` serves home, discovery, saved, profile and account routes. It consumes existing `/api` endpoints and uses the same-origin session. Existing MapLibre map and detailed place/review UI remain in `public/` and are linked from the React shell; retained HTML pages use `modern.css` for visual consistency. Vite proxies API, auth and map/static requests to Express during development; Express serves the React `dist/` build when present.

## Data and authentication

- `User`: username, password hash, profile fields, saved place/list references, recent views, authored reviews, achievements, friends and friend requests.
- `Place`: activity details and GeoJSON Point coordinates with a 2dsphere index.
- `Review`: place reference, display name, rating, comment and timestamps.
- `Conversation`: two participant references and embedded messages.

Signup hashes passwords with bcrypt and login compares hashes. Authentication is a server-side Express session stored in the default in-memory store; the session secret is loaded from `.env`/process environment, with a development-only fallback. Cookies are httpOnly, sameSite=lax, and secure in production. The static browser app relies on same-origin session cookies. This is not yet suitable for horizontally scaled production or independent native clients.

## Target direction

Keep a Node/Express REST API as the shared boundary for React web and Expo clients. Separate server startup from an importable Express app, group handlers by resource, validate inputs and return predictable JSON/error shapes. Use MongoDB Atlas through `MONGO_URI`. Keep web and mobile clients separate from backend deployment; configure API base URLs per environment. Preserve existing resource concepts and migrate incrementally. Evaluate a production session store for web and a token-based strategy for mobile before implementing cross-origin clients. MapLibre integration must account for differences between web GL and native Expo support.

## Known debt and risks

- Monolithic `server.js` mixes routing, data access, business rules and startup.
- Unmounted route files are stale/broken; review route uses undefined identifiers and has malformed structure.
- Route-level async error handling and validation are inconsistent; some handlers accept invalid IDs or missing user records.
- Saved endpoints return an empty array/object when logged out, while other endpoints return 401.
- Default MemoryStore, CSRF protection and rate limiting need production review.
- `express-session` does not configure a shared store; production replicas would not share sessions.
- Static server uses a relative `public` path and fixed port; configuration is not environment-specific.
- Unit tests cover signup validation and redirect safety. API integration tests and CI are still absent. Vite provides a production build for the React entry only.
- React discovery is an initial migration slice; it does not yet replace legacy saved/profile/auth/map workflows. No Expo client exists.
- Review creation and user review history are separate writes, so partial failures can leave inconsistent data.
