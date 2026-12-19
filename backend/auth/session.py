"""Who is logged in, as recorded in the signed session cookie.

The session cookie is signed with FLASK_SECRET_KEY by Starlette's
SessionMiddleware, so a value in it can only have been put there by us.
The old `activeUserId` cookie is still set by the frontend as a display hint,
but it is never trusted for identity.
"""

from datetime import datetime, timedelta
from typing import Annotated

import sqlalchemy as sa
from fastapi import Depends, HTTPException, Request

import backend.utils.env_reader as env
from backend.data.db_connections import Session
from backend.data.db_schema import User
from backend.types.api_schemas import UserID
from backend.types.api_validators import validate_user_id

# New key names on purpose: before email login, the session's "user_id" was
# copied from the unverified activeUserId cookie, so old sessions prove nothing.
_USER_KEY = "auth_user_id"
_VERIFIED_EMAIL_KEY = "auth_verified_email"
_VERIFIED_AT_KEY = "auth_verified_at"

# How long someone who proved they own an email has to pick a username.
SIGNUP_WINDOW = timedelta(minutes=30)


def get_session_user_id(request: Request) -> UserID | None:
    raw = request.session.get(_USER_KEY)
    if not raw:
        return None
    user_id, code = validate_user_id(raw)
    if code != 0:
        log_out(request)
        return None
    return user_id


def log_in(request: Request, user_id: UserID) -> None:
    request.session.pop(_VERIFIED_EMAIL_KEY, None)
    request.session.pop(_VERIFIED_AT_KEY, None)
    request.session[_USER_KEY] = user_id


def log_out(request: Request) -> None:
    for key in (_USER_KEY, _VERIFIED_EMAIL_KEY, _VERIFIED_AT_KEY):
        request.session.pop(key, None)


def remember_verified_email(request: Request, email: str) -> None:
    """Someone proved they own `email` but has no account yet."""
    request.session[_VERIFIED_EMAIL_KEY] = email
    request.session[_VERIFIED_AT_KEY] = datetime.now().isoformat()


def get_verified_email(request: Request) -> str | None:
    email = request.session.get(_VERIFIED_EMAIL_KEY)
    verified_at = request.session.get(_VERIFIED_AT_KEY)
    if not email or not verified_at:
        return None
    if datetime.now() - datetime.fromisoformat(verified_at) > SIGNUP_WINDOW:
        return None
    return email


def get_user_row(user_id: UserID) -> User | None:
    with Session() as session:
        user = session.execute(
            sa.select(User).where(User.user_id == user_id)
        ).scalar_one_or_none()
        if user is not None:
            session.expunge(user)
        return user


def is_admin(user: User | None) -> bool:
    return bool(user and user.email and user.email.lower() in env.ADMIN_EMAILS)


def require_user(request: Request) -> User:
    user_id = get_session_user_id(request)
    if user_id is None:
        raise HTTPException(status_code=401, detail="Not logged in")
    user = get_user_row(user_id)
    if user is None:
        # The account was deleted since this session logged in.
        log_out(request)
        raise HTTPException(status_code=401, detail="Not logged in")
    return user


def require_admin(request: Request) -> User:
    user = require_user(request)
    if not is_admin(user):
        raise HTTPException(status_code=403, detail="Admins only")
    return user


CurrentUser = Annotated[User, Depends(require_user)]
