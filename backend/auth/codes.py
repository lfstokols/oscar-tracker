"""Creating and checking one-time login codes."""

import hashlib
import hmac
import secrets
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta
from enum import Enum

import sqlalchemy as sa

import backend.utils.env_reader as env
from backend.data.db_connections import Session
from backend.data.db_schema import LoginCode

CODE_LIFETIME = timedelta(minutes=10)
MAX_ATTEMPTS = 5
# At most this many codes per email address per window...
MAX_CODES_PER_EMAIL = 3
EMAIL_WINDOW = timedelta(minutes=15)
# ...and this many requests per IP address per window.
MAX_REQUESTS_PER_IP = 10
IP_WINDOW_SECONDS = 15 * 60

# Per-IP counts live in memory: prod runs one uvicorn worker, and losing the
# counts on restart is harmless.
_requests_by_ip: dict[str, deque[float]] = defaultdict(deque)


class CheckResult(Enum):
    OK = "ok"
    WRONG = "wrong"
    # No usable code: never requested, expired, already used, or too many tries.
    EXPIRED = "expired"


def _hash_code(email: str, code: str) -> str:
    key = env.FLASK_SECRET_KEY.encode()
    return hmac.new(key, f"{email}:{code}".encode(), hashlib.sha256).hexdigest()


def ip_is_rate_limited(ip: str) -> bool:
    now = time.monotonic()
    recent = _requests_by_ip[ip]
    while recent and now - recent[0] > IP_WINDOW_SECONDS:
        recent.popleft()
    if len(recent) >= MAX_REQUESTS_PER_IP:
        return True
    recent.append(now)
    return False


def email_is_rate_limited(email: str) -> bool:
    since = datetime.now() - EMAIL_WINDOW
    with Session() as session:
        count = session.execute(
            sa.select(sa.func.count())
            .select_from(LoginCode)
            .where(LoginCode.email == email, LoginCode.created_at > since)
        ).scalar_one()
    return count >= MAX_CODES_PER_EMAIL


def create_code(email: str) -> str:
    """Make a new code for `email`, replacing any earlier unused ones."""
    code = f"{secrets.randbelow(1_000_000):06d}"
    now = datetime.now()
    with Session() as session:
        # Only the newest code works, so an older email can't be used later.
        _ = session.execute(
            sa.update(LoginCode)
            .where(LoginCode.email == email, LoginCode.used_at.is_(None))
            .values(used_at=now)
        )
        # Old rows are only useful for rate limiting; clear them out as we go.
        _ = session.execute(
            sa.delete(LoginCode).where(LoginCode.created_at < now - timedelta(days=1))
        )
        session.add(
            LoginCode(
                email=email,
                code_hash=_hash_code(email, code),
                created_at=now,
                expires_at=now + CODE_LIFETIME,
                attempts=0,
            )
        )
        session.commit()
    return code


def check_code(email: str, code: str) -> CheckResult:
    """Check `code` against the newest live code for `email`, using it up if right."""
    now = datetime.now()
    with Session() as session:
        row = (
            session.execute(
                sa.select(LoginCode)
                .where(
                    LoginCode.email == email,
                    LoginCode.used_at.is_(None),
                    LoginCode.expires_at > now,
                )
                .order_by(LoginCode.created_at.desc())
                .limit(1)
            )
            .scalars()
            .first()
        )
        if row is None:
            return CheckResult.EXPIRED
        if hmac.compare_digest(row.code_hash, _hash_code(email, code.strip())):
            row.used_at = now
            session.commit()
            return CheckResult.OK
        row.attempts += 1
        if row.attempts >= MAX_ATTEMPTS:
            row.used_at = now
        session.commit()
        return CheckResult.EXPIRED if row.used_at else CheckResult.WRONG
