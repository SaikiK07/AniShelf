# AniShelf

AniShelf is a small full-stack anime streaming and watchlist web app built with the MERN stack. It has user registration and login, a browsable anime catalog, episode pages with a video player, a personal watchlist, comments, and an admin page for managing the catalog and users.

The catalog starts empty and is managed through the admin page. An admin can add anime and episodes one by one, using poster images and video links (direct `.mp4` links or YouTube links).

## Features

- **Accounts** - register and sign in with JWT authentication. New accounts get the `user` role; admins are created with a script.
- **Catalog** - browse anime, search by title/studio/description, and filter by genre and status.
- **Anime pages** - details, episode list and a comment section.
- **Streaming page** - plays direct video links and YouTube links, with previous/next episode buttons and an episode sidebar.
- **Profile & watchlist** - signed-in users can open their profile from their username or the Profile link to see account details and manage their saved anime.
- **Comments** - signed-in users can comment on anime; authors and admins can delete comments.
- **Admin page** - dashboard counts, add/edit/delete anime and episodes, manage user roles, and remove comments.
- **Anime-style interface** - dark theme with a featured hero, poster cards, episode lists and clean admin tables.

## Tech Stack

| Layer    | Tools                                                         |
| -------- | ------------------------------------------------------------- |
| Frontend | React 19, Vite, React Router, Axios                           |
| Backend  | Node.js, Express 5, Mongoose, JWT, bcryptjs, Helmet, Morgan   |
| Database | MongoDB (Atlas or a local MongoDB server)                     |

## Project Structure

```
AniShelf/
├── backend/
│   ├── config/         # MongoDB connection (mongoose.connect)
│   ├── middleware/     # Auth and error handling
│   ├── models/         # Mongoose schemas: User, Anime, Episode, Comment
│   ├── routes/         # auth, anime, episodes, users, comments, admin
│   ├── scripts/        # create-admin and clear-catalog scripts
│   ├── utils/          # helpers (tokens, slugs, public user shape)
│   └── server.js       # Express entry point
└── frontend/
    ├── public/         # Favicon
    └── src/
        ├── api/        # Axios client
        ├── components/ # Shared UI components
        ├── context/    # Auth and toast providers
        ├── hooks/      # Data-fetching and helper hooks
        ├── pages/      # Route pages
        ├── styles/     # Global CSS
        └── utils/      # Formatting helpers
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB Atlas cluster (or a local MongoDB server)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
MONGODB_DB=anishelf
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173

# Used by "npm run admin" to create or promote an admin account.
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@anishelf.dev
ADMIN_PASSWORD=change-this-password
```

Start the API:

```bash
npm run dev      # nodemon
# or
npm start
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

Create the first admin account (it uses the `ADMIN_*` values from `.env`; if the email already exists, that account is promoted to admin):

```bash
npm run admin
```

The catalog is empty by default. Sign in as the admin and add anime and episodes from the admin page. To wipe all anime, episodes and comments later (user accounts are kept, watchlists are cleared):

```bash
npm run clear -- --yes
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the backend on port 5000.

### 3. Production build

```bash
cd frontend
npm run build
```

Then run the backend with `NODE_ENV=production`. It serves the built frontend from `frontend/dist` and exposes the API at `/api`.

## Admin Account

No accounts are created automatically. Set `ADMIN_USERNAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`, run `npm run admin`, then sign in with that email and password. You can also register a normal account on the site and promote it by running `npm run admin` with that email. Admins can also change other users' roles from the Users tab on the admin page.

## MongoDB Note

The backend connects to whatever `MONGODB_URI` is set in `backend/.env`.

- **MongoDB Atlas:** make sure your current IP address is added to **Network Access** in the Atlas dashboard (or allow `0.0.0.0/0` for local development only).
- **Local MongoDB:** set `MONGODB_URI=mongodb://127.0.0.1:27017/anishelf` and make sure the MongoDB service is running.

If the database cannot be reached, the server stops with a connection error message.

## API Overview

| Method | Endpoint                          | Description                              |
| ------ | --------------------------------- | ---------------------------------------- |
| POST   | `/api/auth/register`              | Create a normal user account             |
| POST   | `/api/auth/login`                 | Log in and receive a JWT                 |
| GET    | `/api/auth/me`                    | Current user profile                     |
| GET    | `/api/anime`                      | List anime (search, genre, status, type) |
| GET    | `/api/anime/genres`               | List genres used in the catalog          |
| GET    | `/api/anime/:identifier`          | Anime detail and its episodes            |
| POST   | `/api/anime`                      | Create anime (admin)                     |
| PUT    | `/api/anime/:id`                  | Update anime (admin)                     |
| DELETE | `/api/anime/:id`                  | Delete anime and related data (admin)    |
| GET    | `/api/anime/:animeId/episodes`    | Episodes for one anime                   |
| POST   | `/api/anime/:animeId/episodes`    | Add episode (admin)                      |
| GET    | `/api/episodes/:id`               | Episode detail with prev/next episode    |
| PUT    | `/api/episodes/:id`               | Update episode (admin)                   |
| DELETE | `/api/episodes/:id`               | Delete episode (admin)                   |
| GET    | `/api/users/watchlist`            | Current user's watchlist                 |
| POST   | `/api/users/watchlist/:animeId`   | Toggle an anime in the watchlist         |
| GET    | `/api/comments?animeId=...`       | Comments for one anime                   |
| POST   | `/api/comments`                   | Post a comment                           |
| DELETE | `/api/comments/:id`               | Delete a comment (author or admin)       |
| GET    | `/api/admin/stats`                | Catalog, user and comment counts         |
| GET    | `/api/admin/users`                | List users                               |
| PATCH  | `/api/admin/users/:id/role`       | Change a user's role (admin)             |
| DELETE | `/api/admin/users/:id`            | Delete a user and their comments (admin) |
| GET    | `/api/admin/comments`             | Latest comments for moderation           |
| DELETE | `/api/admin/comments/:id`         | Delete a comment (admin)                 |

## Scripts

| Location | Command                 | Purpose                                |
| -------- | ----------------------- | -------------------------------------- |
| backend  | `npm run dev`           | Start API with nodemon                 |
| backend  | `npm start`             | Start API with Node                    |
| backend  | `npm run admin`         | Create or promote an admin account     |
| backend  | `npm run clear -- --yes`| Delete all anime, episodes, comments   |
| frontend | `npm run dev`           | Start Vite dev server                  |
| frontend | `npm run build`         | Build for production                   |
| frontend | `npm run preview`       | Preview the production build           |

## License

This is an academic project. The code is provided for learning purposes. Content added through the admin page is stored in your own database and streamed from the links you provide.
