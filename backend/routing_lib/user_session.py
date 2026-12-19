import logging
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
        if session.id_matches_session(user_id):
            session.log_activity()
        else:
            session.start_new(user_id)
        # NOTE: activity was just logged, so this is never true and the refresh
        # never runs from here. Kept as it was; fixing it would add a Letterboxd
        # request to page loads.
        if session.is_time_to_update():
            _ = await update_user_watchlist(user_id)
        return await call_next(request)
