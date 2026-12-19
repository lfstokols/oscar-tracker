import asyncio
import logging
import time
from datetime import datetime, timedelta
from enum import Enum
from typing import override

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

from backend.auth.session import get_session_user_id
from backend.scheduled_tasks.check_rss import update_user_watchlist
from backend.types.api_schemas import UserID


class UserSession:
    delta_minutes_inactive = 20

    def __init__(self, request: Request):
        super().__init__()
        self.session = request.session

    def start_new(self, user_id: UserID) -> None:
        self.session[_SessionArgs.user_id.value] = user_id
        # Store as ISO string - datetime objects aren't JSON serializable for session cookies
        self.session[_SessionArgs.last_activity.value] = datetime.now().isoformat()

    def end(self) -> None:
        self.session[_SessionArgs.user_id.value] = None
        self.session[_SessionArgs.last_activity.value] = None

    def log_activity(self) -> None:
        self.session[_SessionArgs.last_activity.value] = datetime.now().isoformat()

    def is_time_to_update(self) -> bool:
        last_activity_str = self.session.get(_SessionArgs.last_activity.value)
        if not last_activity_str:
            return True
        last_activity = datetime.fromisoformat(last_activity_str)
        time_since_last_activity = datetime.now() - last_activity
        return time_since_last_activity > timedelta(
            minutes=UserSession.delta_minutes_inactive
        )

    def id_matches_session(self, user_id: UserID) -> bool:
        return self.session.get(_SessionArgs.user_id.value) == user_id

    def session_added_user(self) -> None:
        if _SessionArgs.new_user_additions.value not in self.session:
            self.session[_SessionArgs.new_user_additions.value] = []
        self.session[_SessionArgs.new_user_additions.value].append(
            datetime.now().isoformat()
        )


class _SessionArgs(Enum):
    # Which user the activity timestamps below belong to. This is bookkeeping,
    # not identity: who is logged in lives in backend.auth.session.
    user_id = "activity_user_id"
    last_activity = "last_activity"
    new_user_additions = "new_user_additions"


# Refreshes started in this process: guards against the burst of parallel
# requests a page load sends, which all carry the same stale cookie.
_refreshing: set[UserID] = set()
_last_refresh: dict[UserID, float] = {}
_background_tasks: set[asyncio.Task[None]] = set()


def _start_refresh(user_id: UserID) -> None:
    """Refresh the user's watchlist from Letterboxd without delaying the request."""
    recent = _last_refresh.get(user_id)
    min_gap = UserSession.delta_minutes_inactive * 60
    if user_id in _refreshing or (recent and time.monotonic() - recent < min_gap):
        return
    _refreshing.add(user_id)
    _last_refresh[user_id] = time.monotonic()

    async def run() -> None:
        try:
            if changed := await update_user_watchlist(user_id):
                logging.info(f"Letterboxd refresh marked {changed} seen for {user_id}")
        except Exception:
            logging.exception(f"Letterboxd refresh failed for {user_id}")
        finally:
            _refreshing.discard(user_id)

    task = asyncio.create_task(run())
    _background_tasks.add(task)
    task.add_done_callback(_background_tasks.discard)


class SessionMiddleware(BaseHTTPMiddleware):
    """Refreshes the logged-in user's Letterboxd watchlist after inactivity."""

    @override
    async def dispatch(self, request: Request, call_next):
        if "session" not in request.scope:
            logging.error(
                "Request has no session, I think the order of middlewares is wrong."
            )
            return await call_next(request)
        user_id = get_session_user_id(request)
        if user_id is None:
            return await call_next(request)
        session = UserSession(request)
        # Decide before logging this request's activity, which resets the clock.
        if not session.id_matches_session(user_id):
            due = True
            session.start_new(user_id)
        else:
            due = session.is_time_to_update()
            session.log_activity()
        if due:
            _start_refresh(user_id)
        return await call_next(request)
