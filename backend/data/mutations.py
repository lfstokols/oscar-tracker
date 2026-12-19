import logging
from contextlib import contextmanager
from datetime import datetime
from typing import Any

import pandas as pd
import sqlalchemy as sa

from backend.data.db_connections import Session
from backend.data.db_schema import (
    Goal,
    LoginCode,
    Movie,
    Nomination,
    User,
    WatchEvent,
    Watchnotice,
)
from backend.data.goals import canonical_selector
from backend.data.utils import (
    create_unique_goal_id,
    create_unique_movie_id,
    create_unique_user_id,
)
from backend.types.api_schemas import (
    MovieID,
    UserID,
    api_GoalCreate,
    api_GoalUpdate,
    api_Preferences,
)
from backend.types.api_validators import MovieValidator
from backend.types.my_types import *


def add_user(username: str, **kwargs) -> UserID:
    user_id = create_unique_user_id()
    try:
        assert username is not None
        assert all(key in User.__table__.columns.keys() for key in kwargs), (
            f"Invalid user column(s): {[k for k in kwargs if k not in User.__table__.columns.keys()]}"
        )
    except Exception as e:
        logging.error(f"Tried to add new user with invalid columns: {e}")
        raise e
    mutation = sa.insert(User).values(
        user_id=user_id,
        username=username,
        **kwargs,
    )
    with Session() as session:
        _ = session.execute(mutation)
        session.commit()
    return user_id


def update_user(userId: UserID, new_data: dict[str, str]):

    assert all(key in User.__table__.columns.keys() for key in new_data), (
        f"Invalid user column(s): {[k for k in new_data if k not in User.__table__.columns.keys()]}"
    )
    with Session() as session:
        _ = session.execute(
            sa.update(User).where(User.user_id == userId).values(**new_data)
        )
        session.commit()


def set_preferences(userId: UserID, preferences: api_Preferences) -> None:
    with Session() as session:
        _ = session.execute(
            sa.update(User)
            .where(User.user_id == userId)
            .values(preferences=preferences.model_dump(mode="json"))
        )
        session.commit()


def delete_user(userId: UserID):
    """Delete a user and everything tied to them: watch status, history, goals,
    login codes.

    SQLite doesn't enforce foreign keys here, so nothing cascades on its own.
    """
    with Session() as session:
        email = session.execute(
            sa.select(User.email).where(User.user_id == userId)
        ).scalar()
        _ = session.execute(sa.delete(Watchnotice).where(Watchnotice.user_id == userId))
        _ = session.execute(sa.delete(WatchEvent).where(WatchEvent.user_id == userId))
        _ = session.execute(sa.delete(Goal).where(Goal.user_id == userId))
        if email:
            _ = session.execute(sa.delete(LoginCode).where(LoginCode.email == email))
        _ = session.execute(sa.delete(User).where(User.user_id == userId))
        session.commit()


@contextmanager
def get_and_set_rss_timestamp(userId: UserID):
    with Session() as session:
        last_checked = session.execute(
            sa.select(User.last_letterboxd_check).where(User.user_id == userId)
        ).scalar()
        last_checked = (
            pd.Timestamp(last_checked, tz="UTC") if last_checked else pd.Timestamp.min
        )
        new_time = pd.Timestamp.now(tz="UTC")
        try:
            yield last_checked
        except Exception as e:
            logging.error(
                f"Error while checking rss, last_checked_time not updated: {e}"
            )
            raise e
        else:
            _ = session.execute(
                sa.update(User)
                .where(User.user_id == userId)
                .values(last_letterboxd_check=new_time)
            )
            session.commit()


def set_watch_status(
    year: int,
    userId: UserID,
    movieId: MovieID,
    status: WatchStatus,
    source: WatchEventSource,
    occurred_at: datetime | None = None,
) -> bool:
    """Set a user's watch status for a movie and record the change in watch_events.

    Does nothing if the status is already `status`, so the Letterboxd sync, which
    re-sends every film it finds, only records real changes. `occurred_at` is
    when it happened if known (a Letterboxd diary date); it defaults to now.

    Returns True if the status changed.
    """
    now = datetime.now()
    with Session() as session:
        current = session.execute(
            sa.select(Watchnotice.status)
            .where(Watchnotice.user_id == userId)
            .where(Watchnotice.movie_id == movieId)
        ).scalar()
        old_status = current or WatchStatus.BLANK
        if old_status == status:
            return False
        if status == WatchStatus.BLANK:
            _ = session.execute(
                sa.delete(Watchnotice)
                .where(Watchnotice.user_id == userId)
                .where(Watchnotice.movie_id == movieId)
            )
        else:
            _ = session.execute(
                sa.insert(Watchnotice)
                .prefix_with("OR REPLACE")
                .values(year=year, user_id=userId, movie_id=movieId, status=status)
            )
        session.add(
            WatchEvent(
                user_id=userId,
                movie_id=movieId,
                year=year,
                old_status=old_status,
                new_status=status,
                occurred_at=occurred_at or now,
                recorded_at=now,
                source=source.value,
            )
        )
        session.commit()
    return True


def add_nomination(year, nomination: Nom):
    movie = nomination[NomColumns.MOVIE.value]
    category = nomination[NomColumns.CATEGORY.value]
    note = (
        nomination[NomColumns.NOTE.value]
        if NomColumns.NOTE.value in nomination
        else None
    )
    with Session() as session:
        _ = session.execute(
            sa.insert(Nomination)
            .prefix_with("OR REPLACE")
            .values(year=year, movie_id=movie, category_id=category, note=note)
        )
        session.commit()


# `movie` is usually the id of the movie to update
# If try_title_lookup, then `movie` is interpreted as the title of the movie
# 		In that case, the id of the movie is returned (whether it was found or created)
# `new_data` is a dictionary of new data to add or update
def update_movie(
    movie: MovieID,
    year: int,
    new_data: dict[str, Any] = {},
):
    movieId = movie
    try:
        _ = MovieValidator(movie=movieId)
    except Exception as e:
        logging.error(f"update_movie() got invalid movie id '{movieId}'. {e}")
        raise Exception(f"Invalid movie id '{movieId}'.\nDid you send a title?") from e
    assert all(key in Movie.__table__.columns.keys() for key in new_data), (
        f"Invalid movie column(s): {[k for k in new_data if k not in Movie.__table__.columns.keys()]}"
    )
    with Session() as session:
        _ = session.execute(
            sa.update(Movie).where(Movie.movie_id == movieId).values(**new_data)
        )
        session.commit()


def add_movie(year: int, title: str) -> MovieID:
    id = create_unique_movie_id(year=year)
    with Session() as session:
        _ = session.execute(
            sa.insert(Movie).values(year=year, movie_id=id, title=title)
        )
        session.commit()
    return id


class DuplicateGoalError(Exception):
    """The user already has a goal with this year, selector and target."""


def add_goal(userId: UserID, goal: api_GoalCreate) -> str:
    """Store a new goal and return its id. Check it first with
    goals.validate_new_goal. Raises DuplicateGoalError if the user already has
    the same goal for that year (dropped ones included: un-drop it instead)."""
    selector = canonical_selector(goal.selector)
    target_kind = goal.target.kind
    with Session() as session:
        # The unique index can't catch duplicate "all" goals (NULL target_value
        # counts as distinct in SQLite), so check here as well.
        existing = session.execute(
            sa.select(Goal.goal_id)
            .where(Goal.user_id == userId)
            .where(Goal.year == goal.year)
            .where(Goal.selector == selector)
            .where(Goal.target_kind == target_kind)
            .where(
                Goal.target_value.is_(None)
                if goal.target.value is None
                else Goal.target_value == goal.target.value
            )
        ).first()
        if existing:
            raise DuplicateGoalError()
        goal_id = create_unique_goal_id()
        session.add(
            Goal(
                goal_id=goal_id,
                user_id=userId,
                year=goal.year,
                label=goal.label,
                preset_key=goal.presetKey,
                selector=selector,
                target_kind=target_kind,
                target_value=goal.target.value,
                tier=goal.tier.value,
                created_at=datetime.now(),
            )
        )
        session.commit()
    return goal_id


def update_goal(goalId: str, update: api_GoalUpdate) -> None:
    """Apply the fields that were sent. dropped=True stamps dropped_at (keeping
    the first time if already dropped); dropped=False clears it."""
    values: dict[str, Any] = {}
    if update.label is not None:
        values["label"] = update.label
    if update.tier is not None:
        values["tier"] = update.tier.value
    if update.dropped is False:
        values["dropped_at"] = None
    elif update.dropped is True:
        values["dropped_at"] = sa.func.coalesce(Goal.dropped_at, datetime.now())
    if not values:
        return
    with Session() as session:
        _ = session.execute(
            sa.update(Goal).where(Goal.goal_id == goalId).values(**values)
        )
        session.commit()


def delete_goal(goalId: str) -> None:
    with Session() as session:
        _ = session.execute(sa.delete(Goal).where(Goal.goal_id == goalId))
        session.commit()
