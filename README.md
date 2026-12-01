# AniShelf

AniShelf is a full-stack anime streaming and tracking web app built with the MERN stack. It includes a browse catalog, search and filters, anime detail pages, an episode player, a personal watchlist, watch history with resume, comments, and an admin dashboard.

All catalog titles, synopses, and artwork in this project are original demo content. Episodes point at public sample video streams (MP4 and HLS), so the project can run without any licensed media. Real content can be added through the admin panel.

## Features

- **Authentication** — JWT-based register and login with protected routes.
- **Catalog** — 18 demo anime with posters, banners, genres, ratings, and 157 episodes.
- **Browse & search** — full-text search plus genre, status, type, year, and sort filters.
- **Streaming page** — MP4/HLS player with progress saving, resume playback, autoplay next, and previous/next navigation.
- **Watchlist & history** — save anime, track progress, and continue watching from the profile page.
- **Comments** — post, like, and delete comments under each episode.
- **Admin panel** — dashboard stats plus create/edit/delete for anime and episodes, and comment moderation.
- **Responsive UI** — clean, restrained dark theme that works on desktop and mobile.

## Tech Stack

| Layer    | Tools                                                        |
| -------- | ------------------------------------------------------------ |
| Frontend | React 19, Vite, React Router, Axios, Lucide icons, hls.js    |
| Backend  | Node.js, Express 5, Mongoose, JWT, bcryptjs, Helmet          |
| Database | MongoDB Atlas (or an embedded MongoDB fallback for offline)  |

## Project Structure

```
AniShelf/
├── backend/
│   ├── config/         # Database connection (Atlas + embedded fallback)
│   ├── middleware/     # Auth and error handling
│   ├── models/         # Mongoose schemas: User, Anime, Episode, Comment
│   ├── routes/         # auth, anime, episodes, users, comments, admin
│   ├── scripts/        # seed and artwork generation scripts
│   ├── utils/          # seed data, helpers
│   └── server.js       # Express entry point
└── frontend/
    ├── public/         # Generated SVG posters and banners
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
- A MongoDB Atlas cluster (optional — an embedded database is used automatically if Atlas is unreachable)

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
AUTO_SEED=true
ALLOW_MEMORY_DB_FALLBACK=true
```

Start the API:

```bash
npm run dev      # nodemon
# or
npm start
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

On first start the database is seeded automatically when it is empty. To re-seed manually:

```bash
npm run seed        # seed only if empty
npm run seed:force  # wipe and re-seed demo data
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

## Demo Accounts

| Role  | Email               | Password  |
| ----- | ------------------- | --------- |
| User  | `demo@anishelf.dev` | `Demo123!` |
| Admin | `admin@anishelf.dev`| `Admin123!` |

The login page also has one-click buttons for both accounts.

## MongoDB Atlas Note

If Atlas rejects the connection because your IP is not whitelisted, the backend logs a warning and falls back to an embedded MongoDB instance. Data is then stored in `backend/.data/db` and persists between restarts.

To use Atlas, add your current IP address to **Network Access** in the Atlas dashboard, or allow `0.0.0.0/0` for local development only. You can disable the fallback by setting `ALLOW_MEMORY_DB_FALLBACK=false`.

## API Overview

| Method | Endpoint                          | Description                          |
| ------ | --------------------------------- | ------------------------------------ |
| POST   | `/api/auth/register`              | Create an account                    |
| POST   | `/api/auth/login`                 | Log in and receive a JWT             |
| GET    | `/api/auth/me`                    | Current user profile                 |
| GET    | `/api/anime`                      | List anime with search/filter/sort   |
| GET    | `/api/anime/featured`             | Featured anime for the hero          |
| GET    | `/api/anime/genres`               | Genre list with counts               |
| GET    | `/api/anime/latest-episodes`      | Recently added episodes              |
| GET    | `/api/anime/:identifier`          | Anime detail (slug or ID)            |
| GET    | `/api/anime/:animeId/episodes`    | Episodes for one anime               |
| GET    | `/api/episodes/:id`               | Episode detail with prev/next        |
| POST   | `/api/episodes/:id/view`          | Increment episode view count         |
| GET    | `/api/users/watchlist`            | Current user's watchlist             |
| POST   | `/api/users/watchlist/:animeId`   | Toggle an anime in the watchlist     |
| GET    | `/api/users/history`              | Watch history                        |
| POST   | `/api/users/history`              | Save watch progress                  |
| GET    | `/api/users/continue-watching`    | In-progress episodes                 |
| GET    | `/api/users/stats`                | Profile statistics                   |
| GET    | `/api/comments`                   | Comments for an anime/episode        |
| POST   | `/api/comments`                   | Post a comment                       |
| POST   | `/api/comments/:id/like`          | Like or unlike a comment             |
| DELETE | `/api/comments/:id`               | Delete a comment (author or admin)   |
| GET    | `/api/admin/stats`                | Admin dashboard statistics           |
| POST   | `/api/admin/anime`                | Create anime (admin)                 |
| PUT    | `/api/admin/anime/:id`            | Update anime (admin)                 |
| DELETE | `/api/admin/anime/:id`            | Delete anime (admin)                 |
| POST   | `/api/admin/episodes`             | Create episode (admin)               |
| PUT    | `/api/admin/episodes/:id`         | Update episode (admin)               |
| DELETE | `/api/admin/episodes/:id`         | Delete episode (admin)               |

## Scripts

| Location | Command            | Purpose                                |
| -------- | ------------------ | -------------------------------------- |
| backend  | `npm run dev`      | Start API with nodemon                 |
| backend  | `npm start`        | Start API with Node                    |
| backend  | `npm run seed`     | Seed demo data if the database is empty|
| backend  | `npm run seed:force` | Wipe and re-seed demo data           |
| backend  | `npm run art`      | Regenerate SVG posters and banners     |
| frontend | `npm run dev`      | Start Vite dev server                  |
| frontend | `npm run build`    | Build for production                   |
| frontend | `npm run preview`  | Preview the production build           |

## License

This is an academic demo project. The code is provided for learning purposes. All demo titles, artwork, and synopses are original fiction; sample videos are hosted publicly by their respective providers.
