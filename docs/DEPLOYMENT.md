# Deployment

Production deployment is not configured yet. Do not deploy without the repository owner's approval.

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

No Render or Vercel configuration, CI workflow, production build, persistent session store, CORS policy, health endpoint or migration procedure exists yet. Confirm domain topology and mobile auth before enabling cross-origin production traffic. Perform deployment only after review and explicit owner approval.
