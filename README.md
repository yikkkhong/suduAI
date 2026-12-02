# Folio Notes — Full-Stack File & Note Management System

A clean, production-ready full-stack note management web application built with **Vue 3 (`<script setup>`, JavaScript)**, **Vite**, **Tailwind CSS v4**, **Node.js / Express 5**, and **SQLite (`better-sqlite3`)**, packaged with **Docker Compose** for consistent local and containerized deployment.

- **Live Demo (Frontend, Vercel):** [https://sudu-ai.vercel.app](https://sudu-ai.vercel.app)
- **Live API (Backend, Render):** [https://folio-notes-api-ab2t.onrender.com/api/health](https://folio-notes-api-ab2t.onrender.com/api/health)

> The Render free tier sleeps when idle, so the first request after a pause can take 30–60 seconds.

---

## Features

- **Full CRUD REST API & Persistent SQLite Storage:** Automatic database directory/file creation and `notes` table initialization (`id`, `title`, `content`, `created_at`, `updated_at`) on server startup.
- **Responsive Card Grid & Instant Search:** Notion/Apple-inspired light UI with real-time filtering across titles and content (`/` keyboard shortcut to focus search) and sorting (`Recently Updated`, `Newest Created`, `Title A–Z`).
- **Smooth Modal Workflows:** Accessible create/edit modal with client- and server-side validation, character counters, `Ctrl/Cmd + Enter` submit shortcut, and a confirmation modal prior to deletion.
- **Polished Feedback & Resilience:** Loading skeletons, custom empty/no-results states, toast notifications for every CRUD action, centralized request timeout/error handling, and graceful server shutdown.
- **Deployment-Ready:** Configurable CORS, environment-variable driven URLs and paths (`VITE_API_URL`, `PORT`, `DB_PATH`, `CORS_ORIGIN`), optional single-container static serving (`SERVE_STATIC=true`), and multi-stage Dockerfiles + `docker-compose.yml`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | Vue 3 (Composition API, `<script setup>`, JavaScript), Vite 8, Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js 24 (ES Modules), Express 5, `cors`, `dotenv` |
| **Database** | SQLite via `better-sqlite3` (WAL mode enabled for file-backed DBs) |
| **Testing** | Node.js built-in test runner (`node --test`) + `node:assert/strict` |
| **Containerization** | Docker, Docker Compose, Nginx reverse proxy |

---

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/db.js               # SQLite initialization, WAL mode, schema creation
│   │   ├── controllers/notesController.js  # Validation, LIKE escaping, CRUD handlers
│   │   ├── middleware/errorHandler.js # 404 & centralized JSON/error handler
│   │   ├── routes/notesRoutes.js      # /api/notes Express router
│   │   ├── app.js                     # Express app factory (CORS, API routes, optional static serving)
│   │   └── server.js                  # Entry point & graceful shutdown
│   ├── tests/notes.test.js            # Automated REST API integration tests
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api/notesApi.js            # Fetch wrapper with timeout & ApiError normalization
│   │   ├── components/                # AppHeader, NoteCard, NoteEditorModal, DeleteConfirmModal, etc.
│   │   ├── composables/               # useNotes.js, useToast.js
│   │   ├── utils/formatDate.js        # Relative & localized timestamp formatters
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.js
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Local Setup Instructions

### Prerequisites

- **Node.js** `>= 22` (tested on Node `v24.12.0`) and **npm**
- *(Optional)* **Docker** and **Docker Compose** for containerized execution

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The API server starts on `http://localhost:3001` and automatically creates `./data/notes.db` with the `notes` table and index on startup.

Run backend automated tests:

```bash
cd backend
npm test
```

### 2. Frontend Setup

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). In local development, `VITE_API_URL=http://localhost:3001` points directly to the Express API (and `vite.config.js` also proxies `/api` to `http://localhost:3001` if `VITE_API_URL` is left unset).

To build the frontend for production:

```bash
cd frontend
npm run build
```

### 3. Docker Compose Setup (Full Stack)

From the repository root:

```bash
docker compose up --build
```

- **Frontend (Nginx + SPA + `/api` proxy):** [http://localhost:8080](http://localhost:8080)
- **Backend API:** [http://localhost:3001/api/health](http://localhost:3001/api/health)
- **SQLite Persistence:** Stored in the named Docker volume `sqlite_data` mounted at `/app/data/notes.db`.

Stop containers (preserving database volume):

```bash
docker compose down
```

### 4. Cloud Deployment Notes

- **Split Hosting (Vercel + Render/Railway):**
  - **Backend (Render, root directory `backend`):** set `PORT` (provided by platform), `DB_PATH=/var/data/notes.db` (persistent disk; without one, data resets on redeploy), and `CORS_ORIGIN=https://sudu-ai.vercel.app`.
  - **Frontend (Vercel, root directory `frontend`):** set `VITE_API_URL=https://folio-notes-api-ab2t.onrender.com`, then redeploy (Vite bakes env vars in at build time).
- **Single-Container Serving:** Build `/frontend` (`npm run build`), then start `/backend` with `SERVE_STATIC=true` so Express serves both `/api/*` and `frontend/dist`.

---

## API Endpoint Documentation

Base URL: `/api`

| Method | Endpoint | Description | Request Body / Query Params | Success Status |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Health check endpoint | — | `200 OK` |
| `GET` | `/api/notes` | List all notes | Optional query: `q` (search term), `sort` (`updated_desc` \| `created_desc` \| `title_asc`) | `200 OK` |
| `GET` | `/api/notes/:id` | Get a single note by ID | Route param: positive integer `id` | `200 OK` |
| `POST` | `/api/notes` | Create a new note | JSON: `{ "title": string, "content": string }` | `201 Created` |
| `PUT` | `/api/notes/:id` | Update an existing note | JSON: `{ "title": string, "content": string }` | `200 OK` |
| `DELETE` | `/api/notes/:id` | Delete a note by ID | Route param: positive integer `id` | `200 OK` |

### Example Payloads

**`POST /api/notes` Request:**

```json
{
  "title": "Sprint Planning Takeaways",
  "content": "Finalize SQLite backup strategy and verify CORS origins before release."
}
```

**`201 Created` Response:**

```json
{
  "data": {
    "id": 1,
    "title": "Sprint Planning Takeaways",
    "content": "Finalize SQLite backup strategy and verify CORS origins before release.",
    "created_at": "2026-12-02T08:20:00.000Z",
    "updated_at": "2026-12-02T08:20:00.000Z"
  }
}
```

**`400 Bad Request` Validation Error Response:**

```json
{
  "error": "Validation failed",
  "details": {
    "title": "Title is required."
  }
}
```

---

## Development Process

AI coding tools were used as an accelerator for scaffolding and boilerplate, while every generated module was reviewed, modified, and verified against production edge cases. Below are three concrete examples from building this project.

### Example 1: SQLite Initialization, Timestamps, and Testability (`backend/src/config/db.js`, `backend/src/app.js`)

1. **Prompt given:**
   > "Write a Node.js ES Module helper using `better-sqlite3` that reads `DB_PATH` from environment variables, automatically creates the SQLite file and a `notes` table (`id`, `title`, `content`, `created_at`, `updated_at`) on startup, and exports a singleton `db` instance for Express routes."
2. **AI output summary:**
   The AI generated a module exporting a top-level singleton `const db = new Database(process.env.DB_PATH || './notes.db')`, using SQLite's `DATETIME DEFAULT CURRENT_TIMESTAMP` for timestamps and directly executing `CREATE TABLE IF NOT EXISTS notes (...)`.
3. **How it was modified/verified:**
   - Replaced the top-level singleton with a `createDatabase(dbPath)` factory function and `resolveDbPath(rawPath)` helper (`backend/src/config/db.js`), and refactored Express setup into `createApp({ db, ... })` (`backend/src/app.js`).
   - Added `fs.mkdirSync(path.dirname(dbPath), { recursive: true })` for file-backed paths while preserving `':memory:'`, enabled `WAL` journal mode for file DBs, and switched timestamp format to UTC ISO-8601 (`strftime('%Y-%m-%dT%H:%M:%fZ', 'now')` in SQL and `new Date().toISOString()` in JS).
   - Verified with `node --test` (`backend/tests/notes.test.js`) using `:memory:` databases and tested `beforeEach` cleanup (fixing double-quoted `'notes'` string literals in test SQL for `better-sqlite3` v13 strictness).
4. **Why those changes were made:**
   - A top-level singleton couples Express to disk I/O at import time and makes isolated tests awkward; dependency-injecting `db` lets tests run deterministically in memory on port `0` without touching local files.
   - Ensuring the parent directory exists prevents `SQLITE_CANTOPEN` crashes on fresh deployments where `/app/data` or `./data` does not yet exist.
   - SQLite's `CURRENT_TIMESTAMP` omits the `Z` timezone indicator (`YYYY-MM-DD HH:MM:SS`), which browsers can parse inconsistently across local timezones; explicit UTC ISO-8601 strings guarantee accurate relative timestamps (`"Just now"`, `"5m ago"`) in the Vue UI.

### Example 2: REST Input Validation, Search Escaping, and Express Error Handling (`backend/src/controllers/notesController.js`, `backend/src/middleware/errorHandler.js`)

1. **Prompt given:**
   > "Create Express controller handlers for `GET`, `POST`, `PUT`, and `DELETE /api/notes` with `q` search and `sort` query parameters, basic empty-field validation, and a global error handler."
2. **AI output summary:**
   The AI produced inline route handlers interpolating `req.query.sort` into `ORDER BY ${req.query.sort}`, building `%${q}%` directly for `LIKE`, checking `if (!title || !content)`, and returning `res.status(500).json({ error: err.message })` in the global error middleware.
3. **How it was modified/verified:**
   - Replaced dynamic `ORDER BY` interpolation with a strict `SORT_CLAUSES` allowlist (`updated_desc`, `created_desc`, `title_asc`).
   - Added `escapeLikeTerm` (`%`, `_`, `\`) with SQL `LIKE ? ESCAPE '\'` so literal `%` or `_` characters in user searches do not act as SQL wildcards.
   - Extracted `parseNoteId` (strict `/^[1-9]\d*$/` check) and `validateNotePayload` (type checks, trimming, non-empty checks, and `200`/`50,000` char limits returning structured `details`).
   - Updated `errorHandler` to catch `entity.parse.failed` (malformed JSON -> `400`) and `entity.too.large` (`413`) while hiding internal stack/DB messages on `500` responses.
   - Verified all error branches (malformed JSON, oversized title, `%` literal search, invalid ID `'abc'`, and missing ID `999`) via automated tests in `backend/tests/notes.test.js`.
4. **Why those changes were made:**
   - Interpolating query parameters into `ORDER BY` creates a SQL injection vector, and unescaped `LIKE` wildcards break literal searches (e.g., searching `"100%"` would match every note).
   - Express 5 routes malformed JSON `body-parser` errors to error middleware; handling `entity.parse.failed` returns a clean `400` JSON response instead of a generic `500` leak.

### Example 3: Environment-Agnostic API Client & Modal UX Guards (`frontend/src/api/notesApi.js`, `frontend/src/components/NoteEditorModal.vue`, `frontend/nginx.conf`)

1. **Prompt given:**
   > "Create a `fetch` wrapper in Vue 3 reading `VITE_API_URL` for CRUD requests and a modal component for creating and editing notes with loading states."
2. **AI output summary:**
   The AI generated `const API = import.meta.env.VITE_API_URL + '/api/notes'` (which evaluates to `'undefined/api/notes'` when unset) without request timeouts, and a modal that closed immediately on submit before awaiting the API response and had no `Escape` key or double-submit guard.
3. **How it was modified/verified:**
   - Implemented `resolveNotesBaseUrl()` in `frontend/src/api/notesApi.js` to handle unset `VITE_API_URL` (falling back to relative `/api/notes` for Vite dev proxy and Docker Nginx reverse proxy), trailing slashes, or values ending in `/api`.
   - Wrapped `fetch` with `AbortController` (65s timeout, to accommodate Render free-tier cold starts) and a typed `ApiError` class preserving `status` and field `details`.
   - Updated `NoteEditorModal.vue` to keep the modal open until `createNote`/`updateNote` resolves (passing an `onServerError` callback to render server validation errors inline), lock backdrop/`Escape` dismissal while `submitting` is true, and support `Ctrl/Cmd + Enter` submission.
   - Verified production bundling with `npm run build` and end-to-end CRUD flows in a live browser against the Express + SQLite backend.
4. **Why those changes were made:**
   - Relative `/api/notes` fallback lets the exact same compiled frontend image work behind Docker Compose's Nginx proxy (`proxy_pass http://backend:3001/api/`) without baking `localhost:3001` into the container bundle, while still supporting split Vercel + Render deployments via `VITE_API_URL`.
   - Closing an editor modal optimistically before the `POST`/`PUT` finishes loses the user's draft if validation or network requests fail; awaiting completion with a loading spinner guarantees no lost edits and prevents duplicate submissions.
