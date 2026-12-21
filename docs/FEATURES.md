# ExploreNI features

## Active modern routes

- `/`: Northern Ireland discovery homepage, place search/cards and the adventure generator.
- `/discover`: place search and category links, database-backed cards and save/unsave controls.
- `/saved`: authenticated saved-place collection with empty and signed-out states.
- `/profile`: profile summary, points, completed activity history and sign-out.
- `/account`: sign-in and registration.
- `/map`: React MapLibre exploration map with marker selection, search and place previews.
- `/place/:id`: React place details, recently viewed tracking, save controls and reviews.
- `/profilepage.html`: expanded profile, edit modal, reviews, achievements, friend requests and friend-to-friend chat.

The older `/homepage.html`, `/results.html`, `/savedpage.html`, `/landingpage.html`, `/device-preview.html`, `/map.html` and `/place.html?id=...` URLs redirect to their modern routes. `/profilepage.html` remains available as the expanded community/profile area because its editing, achievements and friend-chat interactions have not yet been fully migrated to React; it uses the refreshed shared style and links back to React routes.

## Discover Your Next Adventure

The home page calls `GET /api/activities/random` when someone chooses **Surprise me!**. The initial suggestion is free; users can request up to three additional rerolls per UTC day. A result image/title opens its place details. Signed-in reroll usage is stored with the user, and anonymous usage is stored in the Express session. `GET /api/activities/rerolls` returns remaining rerolls and next UTC midnight. Suggested activities do not award points. The user must select **I completed this activity** to post a completion.

## Activity completion and points

Completions are embedded in the existing `User` document with the place reference, name/location snapshots, completion time, idempotency key and points awarded. The atomic user update prevents the same completion key from being recorded twice. Each new completion adds 20 activity points. The existing achievement point total remains in use; new `First Adventure` (40 points) and `Adventure Regular` (100 points) achievements join that total. `/api/me` provides the total and `/api/activity-completions` provides the signed-in user's history.

## Existing retained functionality

Existing registration/login, MapLibre markers/search, place reviews, saved lists, profile editing, recently viewed places, achievements, friends and friend chat remain in the repository and retain their API/model support. The main React navigation reflects the current session and offers sign out while authenticated. The map defaults to OpenFreeMap Positron, a subdued vector style with roads, place names and boundaries; `MAP_STYLE_URL` can override it. Calorie, workout and meal tracking are not present in the reviewed repository and have not been invented here. Friend chat is database-backed user-to-user messaging; there is no AI chat integration in the current application.

## Known incomplete migration

The extended profile/community screen still uses its prior page script. Home, discovery, saved, account, map and place details use React. React component/browser tests and full device-browser visual testing remain outstanding.
