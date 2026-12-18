# Local development setup

## Current application

Requirements: Node.js and npm, plus a reachable MongoDB instance. The default database is `mongodb://127.0.0.1:27017/bit_project`.

1. Install dependencies with `npm install`.
2. Set `MONGO_URI` to your development MongoDB connection and set a unique `SESSION_SECRET` (at least 32 random characters).
3. Start with `npm start`.
4. Open `http://localhost:3000`.

The server currently listens on port 3000 and serves the files in `public/`. Do not use production credentials locally or commit `.env` files. Configuration is supplied through the process environment; until dotenv support is added, export variables in your shell.

## Connections and using ExploreNI

The application has two runtime connections: MongoDB (place, user, review and social data) and the MapLibre web map (map tiles/style are fetched by the browser). There is no OAuth/social login, external API integration, or separately configured frontend/backend connection today. The web client and API share the same origin, so browser requests use relative `/api/...` paths and the session cookie created by signup/login.

To connect locally, start MongoDB and set `MONGO_URI` to its connection string before `npm start`. For Atlas, create a database user, allow the development machine's IP in Network Access, and use the Atlas-provided URI with the database name included. Keep that URI private. MapLibre loads from a public CDN in `map.html`; map styles/tiles depend on external tile servers and an internet connection. No application-specific MapLibre token is configured in this repository.

Open `http://localhost:3000`, create an account on the landing page, then use Home/Explore to browse activities, Map to view locations, Saved to organize saved places, and Profile for profile, reviews, achievements and social features. On narrow screens, the navigation menu button opens the page links; Escape or the backdrop closes it. Some profile and save actions require login. Use Sign out to end the session. If the app cannot connect, check that MongoDB is running/reachable and inspect the terminal for connection errors; the current server only begins listening after MongoDB connects.

## Target development setup

The intended setup has separate backend, React web and Expo mobile commands, each reading environment-specific API URLs. MongoDB Atlas is the target hosted database; use a dedicated development database and restrict its network/user access. Exact commands and scripts will be added as each client is introduced.

## Current limitations

The package has only a `start` script. There are no test, lint, build, web-client or mobile-client scripts yet. Avoid running `seedPlaces.js` against shared data without reviewing its connection target and effects first.
