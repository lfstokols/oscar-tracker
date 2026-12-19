# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Oscar Tracker is a web application for tracking movie viewing and award nominations during the Oscars season. It uses a React/TypeScript frontend with a FastAPI/Python backend and SQLite database.

## Commands

### Frontend Development
```bash
npm run dev          # Start Vite dev server (port 8000, proxies /api to backend)
npm run build        # Build for production (output to dist/)
npm run build:prod   # Build with production mode
npm run typecheck    # tsc --noEmit (Vite does NOT type-check; CI does)
npm run lint         # Run ESLint on TS/TSX files
npm run format       # Run Prettier formatting
npm run format:check # Check formatting without changes
```

### Backend Development
```bash
python backend/devserver.py  # Start FastAPI dev server (port DEVSERVER_PORT, 3080 in .env.example)

# For quick import checks or running backend code outside devserver:
ROOT_DIR=$(pwd) poetry run python -c "from backend.module import thing"
```
The backend requires `ROOT_DIR` env var to be set (devserver.py sets this automatically).

### Fresh clone setup
```bash
cp .env.example .env                          # then fill in TMDB_API_KEY etc.
poetry install && npm ci
poetry run python scripts/seed_dev_db.py      # build var/database/db.sqlite from the seed
```

### Dev database / test data
The local DB (`var/database/`) is gitignored. The test data is committed as a text SQL dump,
`var/seed/dev.sql` (fake users; nominations for 2023-2025). `scripts/seed_dev_db.py` loads it
into the DB path from `.env` and runs `alembic upgrade head`; `--reset` rebuilds from scratch.
When you change test data or add a migration, regenerate the seed (instructions are in the script's
docstring). Never put real names, emails or Letterboxd handles in it.

### Checks (same as CI)
```bash
poetry run ruff check .          # lint (config in pyproject.toml)
poetry run ruff format .         # format
poetry run pyright               # type check; only errors fail CI
poetry run pre-commit run --all-files   # formatting hooks (install: poetry run pre-commit install)
```

### Database Migrations
Alembic is configured for SQLAlchemy migrations. Migration files are in `alembic/versions/`.
`alembic/HEAD` pins the single head revision; `alembic revision` updates it (hook in `env.py`)
and CI checks it (`scripts/migration_head.py`), so two PRs adding migrations conflict in git.

### Development Workflow
Run both servers simultaneously:
- Terminal 1: `npm run dev` (frontend on :8000)
- Terminal 2: `python backend/devserver.py` (backend on :3080)

The Vite dev server proxies `/api/*` requests to the backend.

### Looking at the running app (screenshots, visual checks)
```bash
scripts/dev_up.sh                     # start both servers in the background; prints the URL
node scripts/screenshot.mjs /home --login carol@example.com   # PNGs in var/screenshots/
scripts/dev_up.sh --stop              # stop them again
```
- `dev_up.sh` works in a worktree too: it gives the worktree its own `.env` on free ports,
  links the main checkout's `node_modules` and seeds a separate DB, so it never collides with
  servers running in the main checkout. Logs: `var/logs/dev_up-{backend,frontend}.log`.
- `screenshot.mjs` defaults to mobile + desktop sizes (`--sizes`, `--full`, `--out`; see
  its header) and prints any page errors or failed `/api` calls next to each PNG.
  Read the PNGs to check the result.
- `--login` logs in as a seeded user (`carol@example.com` or `grace@example.com`) through
  `scripts/dev_login_code.py`, which mints a code in the local DB (only when `RUN_DEBUG`).
- Use these rather than the Chrome DevTools MCP browser, which only one session can use at
  a time, or `google-chrome --headless --screenshot`, which hangs on Vite's dev server.

## Architecture

### Backend (backend/)
- **devserver.py**: FastAPI application entry point with uvicorn
- **data/**: Database layer
  - `db_schema.py`: SQLAlchemy ORM models
  - `db_connections.py`: Database initialization and sessions
  - `queries.py`: Read operations
  - `mutations.py`: Write operations
- **routes/**: API endpoint definitions
  - `database_routes.py`: Main CRUD endpoints
  - `forwarding.py`: External API proxying (TMDB, IMDB)
- **logic/**: Business logic and data processing with pandas
- **types/**: Pydantic models (`api_schemas.py`) and validators
- **routing_lib/**: Error handling, session management, request parsing

### Frontend (src/)
- **app/**: Application structure
  - `App.tsx`: Main layout with header, nav drawer, content area
  - `Routing.tsx`: Route definitions
  - `AppProvider.tsx`: Theme, QueryClient, and context setup
  - `routes/`: Page components (HomeTab, UserTab, CategoryTab)
- **features/**: Feature-specific components organized by domain
- **providers/**: Context providers for app state, notifications, routing
- **hooks/**: Custom React hooks (useIsMobile, useActiveUserState, etc.)
- **config/**: Constants, theme config, query client setup

### State Management
- **Server state**: TanStack Query (React Query) for API data
- **App state**: React Context (user session, preferences, year selection)
- **Login**: email + 6-digit emailed code (`backend/auth/`, `src/features/login/`). Who is
  logged in lives in Starlette's signed session cookie; routes get it via `ActiveUserID` /
  `require_user` / `require_admin`. The JS-set `activeUserId`/`activeUsername` cookies are only a
  display hint the server ignores. Without `RESEND_API_KEY`, codes are printed to the backend log.
  Admins = `ADMIN_EMAILS`; `/admin` and `/api/admin/*` require it.
- **Preferences**: `users.preferences` (JSON, shape `api_Preferences`) for logged-in users, with
  localStorage as an instant-start copy and the store while logged out (`usePreferencesState`).
  A new preference needs no migration: add it to `api_Preferences`, `PreferencesSchema` and
  `DEFAULT_PREFERENCES`. Server code reads them with `qu.get_preferences(user_id)`.

### API Structure
Base URL: `/api`
- `POST /api/auth/request|verify|signup|logout`, `GET /api/auth/me` - Login by emailed code
- `GET/PUT/DELETE /api/users` - User management (`POST` is admin-only)
- `GET/PUT /api/users/preferences` - The logged-in user's preferences (`null` until first saved)
- `GET /api/nominations` - Oscar nominations
- `GET /api/movies` - Movie listings
- `GET /api/categories` - Award categories
- `GET/PUT /api/watchlist` - Watch status tracking
- `GET /api/by_user` - User statistics
- `GET /api/by_category` - Category completion stats
- `GET/POST /api/goals`, `PATCH/DELETE /api/goals/{id}` - A user's goals with computed progress
  (`backend/data/goals.py`; plan and decisions in `docs/goals-plan.md`)

### Database
SQLite with SQLAlchemy ORM. WAL journaling enabled for concurrency.
- Primary key formats: `usr_XXXXXX`, `mov_XXXXXX`, `cat_XXXX`
- Main tables: users, movies, nominations, categories, watchlist (current watch status), key_dates
- `watch_events`: append-only history of watch-status changes (source manual or letterboxd,
  `occurred_at` = Letterboxd diary date when known). Change a status only through
  `mu.set_watch_status`, which writes both tables and skips no-op changes. History starts at
  the migration that added the table, so older statuses have no events.
- `goals`: a selector (which movies count, canonical JSON text) + a target. Completion is
  computed on read, never stored; only `dropped_at` records what the user chose.
- `key_dates.kind`: `nominations` / `ceremony` / NULL (countdown only); set it in `/admin`.
  `qu.get_key_date(year, kind)` gives a film year's date (they fall in calendar year + 1).

## Tech Stack

**Frontend**: React 18, TypeScript (strict), Vite, Material-UI, TanStack Query, React Router
**Backend**: FastAPI, SQLAlchemy 2.0, Pydantic v2, Pandas, Python 3.12
**Database**: SQLite
**Tools**: ESLint, Prettier (80 char width), Ruff (lint + format, 88 char width), Pyright, pre-commit

## Environment

Copy `.env.example` to `.env` and configure:
- `DEVSERVER_PORT`: Backend port (3080 in the example; required, Vite's proxy reads it)
- `VITE_PORT`: Frontend dev port (default 8000)
- `TMDB_API_KEY`: The Movie DB API key
- `DATABASE_PATH`: SQLite database location
- `FLASK_SECRET_KEY`: signs the session cookie; must be a real random value in prod
- `RESEND_API_KEY`, `EMAIL_FROM`, `APP_BASE_URL`: login emails (see `.env.example`)
- `ADMIN_EMAILS`: comma-separated admin emails

## Deployment

Production is an Oracle Cloud VM (Ubuntu), reachable as `ssh oracle`. It also hosts
other unrelated sites (`/srv/main-entrypoint`, `/srv/mypage`); don't touch those.

### Server layout
```
/srv/oscar-tracker/                 # LIVE  -> systemd `oscar-tracker`, uvicorn on 127.0.0.1:3535
├── .env                            # shared prod config (symlinked into each release)
├── asgi.py                         # uvicorn entry point (sets ROOT_DIR=/srv/oscar-tracker/current)
├── current -> releases/<ts>        # active release
├── venv -> venv-blue|venv-green    # blue/green venvs (Python 3.12), swapped on each live deploy
├── releases/<YYYY-MM-DD_HH-MM-SS>/ # dist/ backend/ alembic/ alembic.ini pyproject.toml poetry.lock
│                                   #   + symlinks .env, var, asgi.py -> shared copies
└── var/                            # persistent: database/db.sqlite, backups/, logs/

/srv/oscar-tracker-beta/            # BETA  -> systemd `oscar-tracker-beta`, uvicorn on 127.0.0.1:3636
├── .env, asgi.py, venv/            # its own copies
├── backend, dist, alembic, ...     # symlinks into /srv/oscar-tracker/releases/<ts>/
└── var/                            # SEPARATE beta database
```
nginx proxies `oscartracker.stokols.xyz` and `beta.oscartracker.stokols.xyz` to those ports.
Services run as `www-data` with `UMask=0007`.

### Deploy script: `scripts/upload.to.server.sh`
One script used both locally and by CI. Flow:
- `--deploy-beta`: checks the tree is clean, runs `alembic upgrade head` + `alembic check`
  locally, `npm run build:prod`, rsyncs a new timestamped release, re-points beta's
  symlinks, `poetry sync` into beta's venv, backs up beta's DB, migrates, restarts.
- `--promote-beta`: takes the release beta is running and makes it live: installs deps
  into the inactive blue/green venv, stops live, backs up the prod DB and migrates (from
  the new release dir), swaps `current` + `venv`, starts live. A failed migration restores
  the backup and restarts the old version.
- `-y` skips the confirmation prompt; `--name <ts>` targets an existing release.

Config: sourced from `~/deploy.config.sh` locally (`MY_SSH`, `REMOTE_ROOT`, `REMOTE_CURRENT`,
`REMOTE_BETA`, `REMOTE_RELEASES`, `MY_USER`, `DAEMON_GROUP`, `SERVICE_NAME`,
`BETA_SERVICE_NAME`, `POETRY`). In CI (`$CI` set, no config file) the same variables come
from the environment.

### CI: `.github/workflows/ci.yml`
Runs on every PR, and is called by `deploy.yml` before each beta deploy: tsc, ESLint,
Prettier check, Vite build, Ruff lint + format check, Pyright, and `alembic upgrade head`
+ `alembic check` on a fresh database. No unit tests yet. Contributor setup: `CONTRIBUTING.md`.

### CD: `.github/workflows/deploy.yml`
- Push to `main` → CI → deploy to beta (GitHub environment `beta`).
- Manual run "promote-beta-to-live" → promote (environment `production`, requires approval).
- Connects as the limited `oscar-deploy` user. Secrets per environment: `DEPLOY_SSH_KEY`,
  `DEPLOY_KNOWN_HOSTS`, `DEPLOY_HOST`.
- One-time server setup for that user: `scripts/server/setup-deploy-user.sh` (needs sudo).
  `oscar-deploy` owns the app dirs, shares group `oscar-tracker` with `www-data`, and may
  only `sudo systemctl start|stop|restart oscar-tracker[-beta]`.

### Remaining cleanup
- Returning pre-email-login users: `scripts/merge_user.py OLD_ID NEW_ID` moves an old
  account's watch history onto their new one (dry run unless `--apply`).
- Old releases are never pruned (~25 in `releases/`).
