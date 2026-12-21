# API endpoint and page mapping

The Express handlers remain in `server.js`; route/controller/service modules have not yet been extracted. Mongoose models are under `models/`. Browser and React requests are same-origin and use the Express session cookie. These are the implemented route families and their data operations.

| Frontend page or feature | Frontend request | Backend operation / database |
| --- | --- | --- |
| React Account | `POST /signup`, `POST /login`, `GET /logout` | Validate input, bcrypt hash/compare, `User.create`/lookup, rotate/destroy session |
| React Home and Explore | `GET /api/places`, `GET /api/saved/ids` | `Place.find`, user saved-place IDs |
| React Home adventure prompt | `GET /api/activities/random` | `Place.aggregate` with valid-record match and `$sample` |
| Adventure reroll status | `GET /api/activities/rerolls` | Read per-user daily count or anonymous session count; return count and reset timestamp |
| React activity completion | `POST /api/activity-completions` | Validate session/place/key; atomic update to `User.activityCompletions` and `activityPoints`; sync achievement awards |
| React Profile | `GET /api/me`, `GET /api/activity-completions` | User profile/stats/achievements and embedded completion history |
| React Saved | `GET /api/me`, `GET /api/saved`, `POST /api/saved/toggle` | Session check, populate saved Place references, add/remove or move saved assignment |
| React Map | `GET /api/map-config`, `GET /api/places`, `GET /api/saved/ids` | Public JSON map style config, Place records and optional saved IDs |
| React Place detail | `GET /api/places/:id`, `/api/profile`, `POST /api/add-recently-viewed` | Place lookup, signed-in display name and User recent-view history |
| Place reviews | `GET/POST /api/places/:id/reviews`, `GET /api/my-reviews` | Review collection plus user review history and achievement sync in the review POST |
| Expanded profile | `GET /api/me`, `/api/recently-viewed`, `/api/my-reviews`, `/api/achievements`, `/api/friends`, `/api/friends/requests`, `/api/users/search?q=...` | User profile, arrays and public-safe projections |
| Expanded profile editing | `PUT /api/update-profile` | Validated `User.findByIdAndUpdate` |
| Friend requests | `POST /api/friends/request`, `POST /api/friends/respond` | Update reciprocal request/friend arrays in `User` |
| Friend chat | `GET/POST /api/chats/:friendId` | Validate friend relationship; read/create `Conversation` and append embedded message |
| Saved lists | `GET/POST /api/lists`, `DELETE /api/lists/:id`, `GET /api/saved/grouped`, `GET /api/saved/list/:placeId` | User list array and saved-place assignments |

## Route inventory

- **GET pages/config:** `/`, `/discover`, `/saved`, `/profile`, `/account`, `/map`, `/place/:id`, `/device-preview`, `/api/map-config`; legacy HTML redirect routes; `/api/me`, `/api/places`, `/api/places/:id`, `/api/activities/random`, `/api/saved`, `/api/saved/ids`, `/api/profile`, `/api/places/:id/reviews`, `/api/recently-viewed`, `/api/my-reviews`, `/api/achievements`, `/api/users/search`, `/api/friends`, `/api/friends/requests`, `/api/chats/:friendId`, `/api/lists`, `/api/saved/grouped`, `/api/saved/list/:placeId`, `/api/activity-completions`.
- **POST:** `/signup`, `/login`, `/api/saved/toggle`, `/api/places/:id/reviews`, `/api/add-recently-viewed`, `/api/add-review-to-user`, `/api/friends/request`, `/api/friends/respond`, `/api/chats/:friendId`, `/api/lists`, `/api/activity-completions`.
- **PUT:** `/api/update-profile`.
- **DELETE:** `/api/lists/:id`.
- **PATCH:** none.

`routes/login.js`, `routes/places.js`, and `routes/review.js` are not mounted; they are stale modules and are not part of the active API. The active handlers are in `server.js`.

## Important response/auth notes

Most JSON endpoints return their resource directly; errors use `{ "error": "..." }`. Authenticated data endpoints return 401 when signed out. The legacy registration/login form routes redirect after success and return text errors on failure. Save toggles use a default list assignment when called by the React discovery view; list-aware legacy controls still pass their selected list ID. There is no independent native token API yet.
