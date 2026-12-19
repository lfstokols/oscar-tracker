"""Print a fresh login code for an email, straight from the local dev database.

Usage:
    poetry run python scripts/dev_login_code.py carol@example.com

Saves fishing the code out of the backend log. The seeded users with emails are
carol@example.com and grace@example.com. Then POST {"email", "code"} to
/api/auth/verify, or let scripts/screenshot.mjs --login do it. Refuses to run unless
RUN_DEBUG is on, so it can't be pointed at prod.
"""

import argparse
import os
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
os.environ["ROOT_DIR"] = str(REPO_ROOT)
sys.path.insert(0, str(REPO_ROOT))
import backend.utils.env_reader as env  # noqa: E402  (needs ROOT_DIR set first)
from backend.auth.codes import create_code  # noqa: E402
from backend.data.db_schema import normalize_email  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Print a login code for a local dev user."
    )
    _ = parser.add_argument("email")
    args = parser.parse_args()
    if not env.RUN_DEBUG:
        sys.exit("RUN_DEBUG is off in .env; this is for local dev databases only.")
    print(create_code(normalize_email(args.email)))


if __name__ == "__main__":
    main()
