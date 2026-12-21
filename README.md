# ExploreNI

ExploreNI helps people discover activities and places across Northern Ireland. The repository currently contains the original Express-served HTML/JavaScript app and a React discovery frontend introduced incrementally.

## Features
- User Authentication
- Profile Page
- Explore Acitvities Page
- Interactive and Filtered Search Bar
- Interactive Map to explore
- Saved Activities page for future use
- Deatiled information about activities across Northern Ireland
- Full stack review feature


## Current stack

- Legacy web: HTML, CSS and browser JavaScript in `public/`.
- New web: React 19 and Vite in `src/`, consuming existing Express endpoints. Home, Explore, Saved, Profile and Account use modern React routes; the interactive map and full place details remain on maintained legacy pages.
- Backend: Node.js, Express and Mongoose.
- Database: MongoDB, local or MongoDB Atlas.
- Map: MapLibre GL JS on the existing map page.

The React interface is responsive mobile web. A native iOS/Android app has not yet been created.


## Quick start on macOS

Requirements: Node.js 20.19+ (or 22.12+) and npm, plus a reachable MongoDB instance.

```sh
npm install
cp .env.example .env
# Edit .env and set your MongoDB URI and a private random session secret.
npm start
```

In a second Terminal window, from the repository directory:

```sh
npm run dev
```

Open <http://localhost:5173> for the modern React routes. The same React build is served by Express at <http://localhost:3000> after `npm run build`. See [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md) for Atlas and phone preview instructions.

Build the React client with `npm run build`. Jest/Supertest automation and a native Expo client are still outstanding.


## API Endpoints

### Authentication
- `POST /signup ` – Creates a new user account
- `POST /login ` – Log in as a previously created user
- `GET /logout` – logs out the user

- ### Profile
- `GET /api/me` – Gets full information of the user that is logged in
- `GET /api/update-profile` – Updates user information and stores new data
- `GET /api/profile` – Retrieves data regarding the logged in user

### Places 
- `GET /api/places` – Retrieves array regarding all places in the database
- `GET /map` – Serves map.html
- `POST /api/saved/toggle ` – Save or unsave as a user
- `GET /api/saved/` – Retrieves saved places
- `GET /api/saved/ids` – Retrieves place IDs

### Reviews
- `GET /api/places/:id/reviews` – Retrieves reviews based on place ID
- `POST /api/places/:id/reviews` – Creates new review for place


## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Local setup](docs/LOCAL_SETUP.md)
- [Testing](docs/TESTING.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)



## Author
Name: Andrew Watters  
GitHub: @awatters21

