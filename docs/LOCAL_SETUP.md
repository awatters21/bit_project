# Local development setup

## Current application

Requirements: Node.js 20.19+ (or 22.12+) and npm, plus a reachable MongoDB instance. The default database is `mongodb://127.0.0.1:27017/bit_project`.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and replace `SESSION_SECRET` with a random secret. The current server does not automatically load `.env`; export its values in your terminal before starting (or configure them in your shell).
3. Start the backend with `npm start`.
4. In a second terminal, start the React development server with `npm run dev`.
5. Open `http://localhost:5173` for the new React discovery page. The legacy application remains available at `http://localhost:3000`.

Example macOS terminal setup:

```sh
cp .env.example .env
export MONGO_URI='mongodb://127.0.0.1:27017/bit_project'
export SESSION_SECRET="$(openssl rand -hex 32)"
npm install
npm start
```

In a second Terminal window, from the repository directory:

```sh
npm run dev
```

To view from a phone on the same Wi-Fi, use the Mac's local IP address and Vite's displayed port, for example `http://192.168.1.20:5173`. The backend must also be reachable from the phone for API requests; the current Vite proxy targets localhost on the Mac, so this phone preview is not yet a complete supported mobile setup. The frontend is responsive mobile web, not a native app.

The server currently listens on port 3000 and serves the files in `public/`. Do not use production credentials locally or commit `.env` files. Configuration is supplied through the process environment; until dotenv support is added, export variables in your shell.

## Connections and using ExploreNI

The application has two runtime connections: MongoDB (place, user, review and social data) and the MapLibre web map (map tiles/style are fetched by the browser). There is no OAuth/social login, external API integration, or separately configured frontend/backend connection today. The web client and API share the same origin, so browser requests use relative `/api/...` paths and the session cookie created by signup/login.

To connect locally, start MongoDB and set `MONGO_URI` to its connection string before `npm start`. For Atlas, create a database user, allow the development machine's IP in Network Access, and use the Atlas-provided URI with the database name included. Keep that URI private. MapLibre loads from a public CDN in `map.html`; map styles/tiles depend on external tile servers and an internet connection. No application-specific MapLibre token is configured in this repository.

Open `http://localhost:3000`, create an account on the landing page, then use Home/Explore to browse activities, Map to view locations, Saved to organize saved places, and Profile for profile, reviews, achievements and social features. On narrow screens, the navigation menu button opens the page links; Escape or the backdrop closes it. Some profile and save actions require login. Use Sign out to end the session. If the app cannot connect, check that MongoDB is running/reachable and inspect the terminal for connection errors; the current server only begins listening after MongoDB connects.

## Target development setup

The intended setup has separate backend, React web and Expo mobile commands, each reading environment-specific API URLs. MongoDB Atlas is the target hosted database; use a dedicated development database and restrict its network/user access. An Expo project has not yet been created.

## Current limitations

The package has only a `start` script. There are no test, lint, build, web-client or mobile-client scripts yet. Avoid running `seedPlaces.js` against shared data without reviewing its connection target and effects first.
