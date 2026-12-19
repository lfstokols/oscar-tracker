# Contributing

## One-time setup

You need Node 20+, Python 3.12, and [Poetry](https://python-poetry.org/docs/#installation).

```bash
git clone git@github.com:lfstokols/oscar-tracker.git
cd oscar-tracker
npm ci                          # frontend deps
poetry install --no-root        # backend deps, into .venv/
cp .env.example .env            # then fill in TMDB_API_KEY (ask Logan)
poetry run pre-commit install   # auto-format on every commit
git config blame.ignoreRevsFile .git-blame-ignore-revs   # optional: skip formatting commits in git blame
```

The repo ships a small test database (`var/database/db.sqlite`), so the app runs out of the box.

## Running it

```bash
scripts/runservers.sh           # starts both servers; Ctrl-C stops them
```
Or in two terminals: `npm run dev` (frontend) and `poetry run python -m backend.devserver` (backend).
Open http://localhost:8000. Vite forwards `/api` requests to the backend.

## Making a change

1. Branch off `main`: `git switch -c my-change`
2. Commit as you go. The pre-commit hook formats staged files (Ruff for Python,
   Prettier for `src/`). If it changes anything, the commit stops. Look over the
   changes, `git add` them, and commit again.
3. Push and open a pull request. CI runs automatically:
   - frontend: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build:prod`
   - backend: `poetry run ruff check .`, `poetry run ruff format --check .`, `poetry run pyright`, and an Alembic migration check

   You can run any of these locally first.
4. Once CI is green and the PR is approved, merge it.

## Database changes

Models live in `backend/data/db_schema.py`. After changing them, generate a migration
and commit it with your change:

```bash
ROOT_DIR=$(pwd) poetry run alembic revision --autogenerate -m "describe the change"
ROOT_DIR=$(pwd) poetry run alembic upgrade head   # apply it to your local DB
```
`alembic revision` also writes the new revision id to `alembic/HEAD`; commit that too.
CI fails if the models and the migrations don't match, or if `alembic/HEAD` is stale.

If someone else's migration lands first, you'll get a merge conflict in `alembic/HEAD`.
Resolve it by pointing your migration's `down_revision` (and its `Revises:` line) at
the revision in main's `alembic/HEAD`, then run
`poetry run python scripts/migration_head.py --write`.

## What happens after merge

Merging to `main` automatically deploys to **beta** (https://beta.oscartracker.stokols.xyz).
Logan promotes beta to the live site by hand from the Actions tab
("Deploy" → Run workflow → `promote-beta-to-live`).
