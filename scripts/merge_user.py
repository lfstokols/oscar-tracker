"""Move an old account's watch history and goals onto a new account.

For people who used the site before email login and signed up again. Watch
entries the new account already has are kept; the old account's are dropped.
Goals move too, except ones the new account already has (same year, selector
and target).
The new account also gets the old Letterboxd username if it has none.

Usage (from the repo root; DB location comes from .env):
    poetry run python scripts/merge_user.py OLD_ID NEW_ID              # dry run
    poetry run python scripts/merge_user.py OLD_ID NEW_ID --apply
    poetry run python scripts/merge_user.py OLD_ID NEW_ID --apply --delete-old

On the server, run it as the app's user against the live DB, after a backup.
"""

import argparse
import os
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
os.environ.setdefault("ROOT_DIR", str(REPO_ROOT))
sys.path.insert(0, os.environ["ROOT_DIR"])

import sqlalchemy as sa  # noqa: E402

from backend.data.db_connections import Session  # noqa: E402
from backend.data.db_schema import Goal, User, WatchEvent, Watchnotice  # noqa: E402


def main() -> int:
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    parser.add_argument("old_id", help="usr_xxxxxx of the old account")
    parser.add_argument("new_id", help="usr_xxxxxx of the new account")
    parser.add_argument("--apply", action="store_true", help="make the changes")
    parser.add_argument(
        "--delete-old", action="store_true", help="delete the old account afterward"
    )
    args = parser.parse_args()

    with Session() as session:
        old = session.get(User, args.old_id)
        new = session.get(User, args.new_id)
        if old is None or new is None:
            missing = args.old_id if old is None else args.new_id
            print(f"No user {missing}")
            return 1
        print(f"Old: {old.user_id} {old.username!r} email={old.email}")
        print(f"New: {new.user_id} {new.username!r} email={new.email}")

        old_rows = (
            session.execute(
                sa.select(Watchnotice).where(Watchnotice.user_id == old.user_id)
            )
            .scalars()
            .all()
        )
        new_movies = set(
            session.execute(
                sa.select(Watchnotice.movie_id).where(
                    Watchnotice.user_id == new.user_id
                )
            ).scalars()
        )
        to_move = [r for r in old_rows if r.movie_id not in new_movies]
        print(
            f"{len(to_move)} watch entries to move, "
            f"{len(old_rows) - len(to_move)} skipped (new account already has them)"
        )

        def goal_key(g: Goal) -> tuple[int, str, str, int | None]:
            return (g.year, g.selector, g.target_kind, g.target_value)

        old_goals = (
            session.execute(sa.select(Goal).where(Goal.user_id == old.user_id))
            .scalars()
            .all()
        )
        new_goal_keys = {
            goal_key(g)
            for g in session.execute(
                sa.select(Goal).where(Goal.user_id == new.user_id)
            ).scalars()
        }
        goals_to_move = [g for g in old_goals if goal_key(g) not in new_goal_keys]
        print(
            f"{len(goals_to_move)} goals to move, "
            f"{len(old_goals) - len(goals_to_move)} skipped (new account has them)"
        )
        copy_letterboxd = bool(old.letterboxd and not new.letterboxd)
        if copy_letterboxd:
            print(f"Letterboxd {old.letterboxd!r} will be copied to the new account")

        if not args.apply:
            print("Dry run: nothing changed. Add --apply to do it.")
            return 0

        if to_move:
            _ = session.execute(
                sa.update(Watchnotice)
                .where(
                    Watchnotice.user_id == old.user_id,
                    Watchnotice.movie_id.in_([r.movie_id for r in to_move]),
                )
                .values(user_id=new.user_id)
            )
            # Their history moves with them.
            _ = session.execute(
                sa.update(WatchEvent)
                .where(
                    WatchEvent.user_id == old.user_id,
                    WatchEvent.movie_id.in_([r.movie_id for r in to_move]),
                )
                .values(user_id=new.user_id)
            )
        for g in goals_to_move:
            g.user_id = new.user_id
        if copy_letterboxd:
            new.letterboxd = old.letterboxd
        if args.delete_old:
            _ = session.execute(
                sa.delete(Watchnotice).where(Watchnotice.user_id == old.user_id)
            )
            _ = session.execute(
                sa.delete(WatchEvent).where(WatchEvent.user_id == old.user_id)
            )
            _ = session.execute(sa.delete(Goal).where(Goal.user_id == old.user_id))
            session.delete(old)
        session.commit()
        print("Done." + (" Old account deleted." if args.delete_old else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
