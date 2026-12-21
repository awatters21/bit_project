# Deployment

Production deployment is not configured yet. The React app builds into `dist/`; Express serves the built React routes after `npm run build`. There is no Vercel routing/configuration yet. Do not deploy without the repository owner's approval.

## Intended services

- **API:** Node.js/Express on Render.
- **Web:** React app on Vercel.
- **Database:** MongoDB Atlas.
- **Mobile:** Expo build and distribution workflow, to be selected when the mobile client exists.

## Backend requirements

Configure `MONGO_URI` for the production Atlas database, a strong unique `SESSION_SECRET`, and a platform-provided `PORT`. Use HTTPS, secure/httpOnly/sameSite cookie settings and a persistent session store. Restrict CORS to the production web origin and define an explicit mobile authentication strategy. Add health/readiness endpoints and safe logs before deployment. Never put credentials in source control or client bundles.

## Web requirements

Build and deploy the React web client on Vercel with a production API base URL. Configure allowed origins and verify login/session behavior across the chosen domains. Keep secrets out of `VITE_`/public client variables; those values are exposed to users.

## Outstanding deployment work

No Render or Vercel configuration, CI workflow, CORS policy, health endpoint or migration procedure exists yet. MongoDB-backed sessions are configured, but production replica behavior still needs verification. Confirm domain topology and mobile auth before enabling cross-origin production traffic. Perform deployment only after review and explicit owner approval.

## Accessing configured connections

There are no hosted Render, Vercel or Atlas connection details stored in this repository. Obtain deployment URLs and credentials from the account owner or hosting dashboards; do not place credentials in documentation, source, client configuration or chat. The current application uses `MONGO_URI` and `SESSION_SECRET` from its process environment, and MapLibre consumes its style/tile URL from the browser code. Local usage and Atlas network setup are described in [LOCAL_SETUP.md](LOCAL_SETUP.md). A web client hosted on another origin will require explicit CORS and cookie configuration before it can use this API.
