"""Build the local dev database from the committed seed (var/seed/dev.sql).

Usage (from anywhere):
    poetry run python scripts/seed_dev_db.py           # create the DB if it doesn't exist
    poetry run python scripts/seed_dev_db.py --reset   # discard the local DB and rebuild it

The DB location comes from .env (DATABASE_PATH + SQLITE_FILE_NAME). After loading the
seed, this runs `alembic upgrade head` so the DB matches the current schema.

To update the seed after changing test data or adding a migration, dump it with
Python's sqlite3 `iterdump()`, which is how the committed file was made (the sqlite3
CLI's `.dump` quotes names differently and rewrites every line of the diff):
    python3 -c "import sqlite3, sys; sys.stdout.writelines(line + chr(10) for line \
        in sqlite3.connect('var/database/db.sqlite').iterdump())" > var/seed/dev.sql
Keep personal data (real names, emails, Letterboxd handles) out of the seed.
"""

import argparse
import os
import sqlite3
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SEED_FILE = REPO_ROOT / "var" / "seed" / "dev.sql"

os.environ["ROOT_DIR"] = str(REPO_ROOT)
sys.path.insert(0, str(REPO_ROOT))
import backend.utils.env_reader as env  # noqa: E402  (needs ROOT_DIR set first)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Build the local dev DB from var/seed/dev.sql."
    )
    _ = parser.add_argument(
        "--reset", action="store_true", help="delete the existing local DB first"
    )
    args = parser.parse_args()

    db_path = env.DATABASE_PATH / env.SQLITE_FILE_NAME
    sidecars = [
        db_path.with_name(db_path.name + s) for s in ("-wal", "-shm", "-journal")
    ]

    if db_path.exists() and db_path.stat().st_size > 0:
        if not args.reset:
            print(
                f"{db_path} already exists; leaving it alone. Use --reset to rebuild it."
            )
            return
        print(f"Removing {db_path}")
    for p in (db_path, *sidecars):
        p.unlink(missing_ok=True)

    print(f"Loading {SEED_FILE.relative_to(REPO_ROOT)} into {db_path}")
    db_path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(db_path) as conn:
        _ = conn.executescript(SEED_FILE.read_text())
        # Match prod. The dump loads in rollback-journal mode.
        _ = conn.execute("PRAGMA journal_mode=WAL").fetchone()
    conn.close()

    print("Running alembic upgrade head")
    _ = subprocess.run(
        [
            sys.executable,
            "-m",
            "alembic",
            "-x",
            f"sqlalchemy.url=sqlite:///{db_path}",
            "upgrade",
            "head",
        ],
        cwd=REPO_ROOT,
        check=True,
    )
    print("Done.")


if __name__ == "__main__":
    main()
