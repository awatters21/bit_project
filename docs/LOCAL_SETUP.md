# Local development setup

## Current application

Requirements: Node.js 20.19+ (or 22.12+) and npm, plus a reachable MongoDB instance. The default database is `mongodb://127.0.0.1:27017/bit_project`.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`, set your MongoDB URI, then replace `SESSION_SECRET` with a random value. The server loads `.env` automatically on startup. Keep the file private and untracked.
3. Start the backend with `npm start`.
4. In a second terminal, start the React development server with `npm run dev`.
5. Open `http://localhost:5173`. Home, Explore, Saved, Profile, Sign in, Map and individual place details use the React interface. `/profilepage.html` remains available for expanded community features.

Example macOS terminal setup:

```sh
cp .env.example .env
# Edit .env and set MONGO_URI and SESSION_SECRET before starting.
npm install
npm start
```

In a second Terminal window, from the repository directory:

```sh
npm run dev
```

To view from a phone on the same Wi-Fi, use the Mac's local IP address and Vite's displayed port, for example `http://192.168.1.20:5173`. The backend must also be reachable from the phone for API requests; the current Vite proxy targets localhost on the Mac, so this phone preview is not yet a complete supported mobile setup. The frontend is responsive mobile web, not a native app.

The server listens on `PORT` (default 3000) and serves files in `public/`. It loads `.env` automatically with dotenv. Do not use production credentials locally or commit `.env` files.

## Connections and using ExploreNI

The application has two runtime connections: MongoDB (place, user, review and social data) and the MapLibre web map (map tiles/style are fetched by the browser). There is no OAuth/social login, external API integration, or separately configured frontend/backend connection today. The web client and API share the same origin, so browser requests use relative `/api/...` paths and the session cookie created by signup/login.

To connect locally, start MongoDB and set `MONGO_URI` to its connection string in `.env`. For Atlas, create a database user, allow the development machine's IP in Network Access, and use the Atlas-provided URI with the database name included. Keep that URI private. MapLibre GL JS is already listed as a project dependency; the existing map page loads the matching version from a CDN, so it also needs internet access. The default style is the public MapLibre demo style; you can set `MAP_STYLE_URL` in `.env` to a provider style URL. Provider styles may require their own public browser key and usage plan.

Open `http://localhost:5173` for the React application. Use Explore, Map, Saved, Profile and Sign in; some profile, review, completion and save actions require login. `/landingpage.html`, `/map.html` and `/place.html?id=...` redirect to their modern routes. Use Sign out to end the session. If the app cannot connect, check that MongoDB is reachable and inspect the terminal; the server begins listening only after its database connection succeeds.

Run unit tests with `npm test` and create the React production build with `npm run build`.

## Target development setup

The intended setup has separate backend, React web and Expo mobile commands, each reading environment-specific API URLs. MongoDB Atlas is the target hosted database; use a dedicated development database and restrict its network/user access. An Expo project has not yet been created.

## Current limitations

There is no Expo/mobile client or browser end-to-end suite yet. Avoid running `seedPlaces.js` against shared data without reviewing its connection target and effects first.
