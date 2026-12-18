# Local development setup

## Current application

Requirements: Node.js and npm, plus a reachable MongoDB instance. The default database is `mongodb://127.0.0.1:27017/bit_project`.

1. Install dependencies with `npm install`.
2. Set `MONGO_URI` to your development MongoDB connection and set a unique `SESSION_SECRET` (at least 32 random characters).
3. Start with `npm start`.
4. Open `http://localhost:3000`.

The server currently listens on port 3000 and serves the files in `public/`. Do not use production credentials locally or commit `.env` files. A `.env.example` and dotenv loading will be introduced with the environment configuration stage; until then export variables in your shell.

## Target development setup

The intended setup has separate backend, React web and Expo mobile commands, each reading environment-specific API URLs. MongoDB Atlas is the target hosted database; use a dedicated development database and restrict its network/user access. Exact commands and scripts will be added as each client is introduced.

## Current limitations

The package has only a `start` script. There are no test, lint, build, web-client or mobile-client scripts yet. Avoid running `seedPlaces.js` against shared data without reviewing its connection target and effects first.
