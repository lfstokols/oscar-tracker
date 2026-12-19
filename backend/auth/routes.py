"""Login by emailed code: /api/auth/*.

Flow: POST /request {email} emails a 6-digit code. POST /verify {email, code}
logs in the account with that email, or, if there isn't one, remembers the
verified email so POST /signup {username} can create the account.
"""

from typing import Annotated, Literal

import sqlalchemy as sa
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, EmailStr, StringConstraints

import backend.data.mutations as mu
from backend.auth import codes
from backend.auth.email import EmailSendError, send_login_code
from backend.auth.session import (
    get_session_user_id,
    get_user_row,
    get_verified_email,
    is_admin,
    log_in,
    log_out,
    remember_verified_email,
)
from backend.data.db_connections import Session
from backend.data.db_schema import User, normalize_email
from backend.types.api_schemas import UserID

router = APIRouter()

Username = Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9_]{1,15}$")]
Code = Annotated[str, StringConstraints(pattern=r"^\s*\d{6}\s*$")]


class api_LoginRequest(BaseModel):
    email: EmailStr


class api_VerifyRequest(BaseModel):
    email: EmailStr
    code: Code


class api_SignupRequest(BaseModel):
    username: Username


class api_AuthUser(BaseModel):
    id: UserID
    username: str


class api_AuthResult(BaseModel):
    status: Literal["logged_in", "needs_username"]
    user: api_AuthUser | None = None


class api_Me(BaseModel):
    user: api_AuthUser | None
    isAdmin: bool


def _find_user_by_email(email: str) -> User | None:
    with Session() as session:
        user = session.execute(
            sa.select(User).where(User.email == email)
        ).scalar_one_or_none()
        if user is not None:
            session.expunge(user)
        return user


def _username_taken(username: str) -> bool:
    with Session() as session:
        return (
            session.execute(
                sa.select(User.user_id).where(
                    sa.func.lower(User.username) == username.lower()
                )
            ).first()
            is not None
        )


def _logged_in(request: Request, user: User) -> api_AuthResult:
    log_in(request, user.user_id)
    return api_AuthResult(
        status="logged_in",
        user=api_AuthUser(id=user.user_id, username=user.username),
    )


@router.post("/request")
async def request_code(body: api_LoginRequest, request: Request) -> dict[str, bool]:
    email = normalize_email(body.email)
    ip = request.client.host if request.client else "unknown"
    if codes.ip_is_rate_limited(ip) or codes.email_is_rate_limited(email):
        raise HTTPException(
            status_code=429,
            detail="Too many login codes requested. Wait a few minutes and try again.",
        )
    code = codes.create_code(email)
    try:
        await send_login_code(email, code, str(request.base_url))
    except EmailSendError:
        raise HTTPException(
            status_code=502,
            detail="Couldn't send the email. Try again in a bit.",
        )
    # Same answer whether or not the email has an account.
    return {"sent": True}


@router.post("/verify")
async def verify_code(body: api_VerifyRequest, request: Request) -> api_AuthResult:
    email = normalize_email(body.email)
    result = codes.check_code(email, body.code)
    if result == codes.CheckResult.WRONG:
        raise HTTPException(status_code=400, detail="That code isn't right.")
    if result == codes.CheckResult.EXPIRED:
        raise HTTPException(
            status_code=400,
            detail="That code has expired or was already used. Ask for a new one.",
        )
    user = _find_user_by_email(email)
    if user is not None:
        return _logged_in(request, user)
    remember_verified_email(request, email)
    return api_AuthResult(status="needs_username")


@router.post("/signup")
async def sign_up(body: api_SignupRequest, request: Request) -> api_AuthResult:
    email = get_verified_email(request)
    if email is None:
        raise HTTPException(
            status_code=401,
            detail="Confirm your email first; your login may have timed out.",
        )
    existing = _find_user_by_email(email)
    if existing is not None:
        return _logged_in(request, existing)
    if _username_taken(body.username):
        raise HTTPException(status_code=409, detail="That username is taken.")
    user_id = mu.add_user(body.username, email=email)
    user = get_user_row(user_id)
    assert user is not None
    return _logged_in(request, user)


@router.post("/logout")
async def logout(request: Request) -> dict[str, bool]:
    log_out(request)
    return {"ok": True}


@router.get("/me")
async def me(request: Request) -> api_Me:
    user_id = get_session_user_id(request)
    user = get_user_row(user_id) if user_id else None
    if user_id and user is None:
        log_out(request)
    if user is None:
        return api_Me(user=None, isAdmin=False)
    return api_Me(
        user=api_AuthUser(id=user.user_id, username=user.username),
        isAdmin=is_admin(user),
    )
