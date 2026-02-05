# bit_project
A full-stack explorer app that allows users to explore activities throughout Northern Ireland in order to encourage an active society and to increase social sustainability. Uses HTML, CSS, API's, MongoDB and JavaScript

## Features
- User Authentication
- Profile Page
- Explore Acitvities Page
- Interactive and Filtered Search Bar
- Interactive Map to explore
- Saved Activities page for future use
- Deatiled information about activities across Northern Ireland
- Full stack review feature


## Tech Stack
- Frontend: HTML, CSS, JavaScript
-  Backend: Node.js, Express
-  Database: MongoDB


## Installation 
1. Clone the repository
   git clone hhtps://github.com/awatters21/bit_project.git
2. Install Dependencies
   npm install
3. Start the server
   node server.js
4. Open browser at:
   http://localhost:3000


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


## Folder Structure
- models
-  public
    - img
    - js
    - style.css
    - html
- routes
- package.json
- seedPlaces.js
- server.js
- README.md



## Author
Your Name: Andrew Watters  
GitHub: @awatters21

