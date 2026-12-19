"""Keep alembic/HEAD in step with the newest migration.

alembic/HEAD holds one line: the revision id of the single Alembic head. Every
migration changes it, so two pull requests that each add a migration both edit
that line, and whichever merges second gets a git merge conflict instead of
leaving main with two heads (which makes `alembic upgrade head` fail).

Usage:
    poetry run python scripts/migration_head.py          # check (CI runs this)
    poetry run python scripts/migration_head.py --write  # update alembic/HEAD

`alembic revision` runs --write for you (post_write_hooks in alembic.ini).

To resolve the conflict after another migration was merged: point your
migration's down_revision (and its "Revises:" line) at the revision now in
main's alembic/HEAD, then run this with --write.
"""

import argparse
import os
import sys
from pathlib import Path

from alembic.config import Config
from alembic.script import ScriptDirectory

REPO_ROOT = Path(__file__).resolve().parent.parent
HEAD_FILE = REPO_ROOT / "alembic" / "HEAD"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Check or update alembic/HEAD (the single migration head)."
    )
    _ = parser.add_argument(
        "--write", action="store_true", help="update alembic/HEAD to match"
    )
    # alembic's exec hook passes the new revision's filename; it isn't needed.
    _ = parser.add_argument("revision_file", nargs="?", help=argparse.SUPPRESS)
    args = parser.parse_args()

    os.chdir(REPO_ROOT)  # script_location in alembic.ini is relative
    # Loading the migration files imports backend code, which needs ROOT_DIR.
    os.environ.setdefault("ROOT_DIR", str(REPO_ROOT))
    heads = ScriptDirectory.from_config(Config("alembic.ini")).get_heads()

    if len(heads) != 1:
        print(
            f"ERROR: expected one Alembic head, found {len(heads)}: "
            + ", ".join(sorted(heads))
            + "\nRe-parent the newer migration (set its down_revision to the "
            "other head), then run: poetry run python scripts/migration_head.py "
            "--write",
            file=sys.stderr,
        )
        return 1
    head = heads[0]

    if args.write:
        _ = HEAD_FILE.write_text(head + "\n")
        print(f"alembic/HEAD -> {head}")
        return 0

    pinned = HEAD_FILE.read_text().strip() if HEAD_FILE.exists() else "(missing)"
    if pinned != head:
        print(
            f"ERROR: alembic/HEAD says {pinned} but the migration head is {head}."
            "\nRun: poetry run python scripts/migration_head.py --write",
            file=sys.stderr,
        )
        return 1
    print(f"OK: single Alembic head {head}, matches alembic/HEAD")
    return 0


if __name__ == "__main__":
    sys.exit(main())
