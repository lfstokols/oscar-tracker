"""Goals: which movies a goal covers, and how far along a user is.

A goal is a selector (which movies count) plus a target (how much of them).
Progress is computed here on every read, in Python: a year is a few hundred
nominations, so there is no need to push this into SQL. Nothing about
completion is stored, so un-marking a watch un-completes a goal.

Writes are in backend/data/mutations.py (add_goal, update_goal, delete_goal).
"""

import json
from collections import defaultdict
from dataclasses import dataclass, field

import sqlalchemy as sa
from pydantic import TypeAdapter

import backend.data.queries as qu
from backend.data.db_connections import Session
from backend.data.db_schema import (
    Category,
    Goal,
    Movie,
    Nomination,
    WatchEvent,
    Watchnotice,
)
from backend.types.api_schemas import (
    CategoryID,
    GoalSelector,
    GoalTarget,
    GoalTargetKind,
    MovieID,
    SelectAll,
    SelectCategories,
    SelectGrouping,
    SelectMinNoms,
    SelectPicks,
    UserID,
    api_Goal,
    api_GoalCreate,
    api_GoalProgress,
)
from backend.types.my_types import WatchStatus

_selector_adapter: TypeAdapter[GoalSelector] = TypeAdapter(GoalSelector)


class GoalValidationError(ValueError):
    """The goal is well-formed but doesn't fit the data (unknown year or category)."""


# * Selector storage


def canonical_selector(selector: GoalSelector) -> str:
    """The selector as the JSON text stored in goals.selector.

    Sorted keys and sorted, de-duplicated category ids, so two equal selectors
    are always the same string and the table's unique index can compare them.
    """
    data = selector.model_dump(mode="json")
    if "categories" in data:
        data["categories"] = sorted(set(data["categories"]))
    return json.dumps(data, sort_keys=True, separators=(",", ":"))


def parse_selector(text: str) -> GoalSelector:
    return _selector_adapter.validate_json(text)


def validate_new_goal(goal: api_GoalCreate) -> None:
    """Check what the models can't: the year has nominations, and every
    category in the selector is nominated that year. Raises GoalValidationError."""
    if goal.year not in qu.get_years():
        raise GoalValidationError(f"There are no nominations for {goal.year}")
    if isinstance(goal.selector, SelectCategories):
        with Session() as session:
            known = set(
                session.execute(
                    sa.select(Nomination.category_id)
                    .where(Nomination.year == goal.year)
                    .distinct()
                ).scalars()
            )
        unknown = sorted(set(goal.selector.categories) - known)
        if unknown:
            raise GoalValidationError(
                f"Not categories in {goal.year}: {', '.join(unknown)}"
            )


# * The data progress is computed from


@dataclass
class _YearData:
    """One year's nominations, loaded once and shared by all of a user's goals."""

    runtime: dict[MovieID, int | None] = field(
        default_factory=dict[MovieID, int | None]
    )
    # For shorts, the size of their category (5): with shortsAreOneFilm on, a
    # short counts as 1/size of a film. None for features.
    short_category_size: dict[MovieID, int | None] = field(
        default_factory=dict[MovieID, int | None]
    )
    noms_per_movie: dict[MovieID, int] = field(default_factory=dict[MovieID, int])
    category_nominees: dict[CategoryID, set[MovieID]] = field(
        default_factory=dict[CategoryID, set[MovieID]]
    )
    category_grouping: dict[CategoryID, str] = field(
        default_factory=dict[CategoryID, str]
    )


@dataclass
class _UserState:
    seen: set[MovieID]
    todo: set[MovieID]
    # Seen movies that were picks first: a todo -> seen change in watch_events.
    seen_picks: set[MovieID]


def _load_year(year: int) -> _YearData:
    data = _YearData()
    with Session() as session:
        rows = session.execute(
            sa.select(
                Nomination.movie_id,
                Nomination.category_id,
                Category.grouping,
                Category.is_short,
                Category.max_nominations,
                Movie.runtime,
            )
            .join(Category, Nomination.category_id == Category.category_id)
            .join(Movie, Nomination.movie_id == Movie.movie_id)
            .where(Nomination.year == year)
        ).all()
    nominees: defaultdict[CategoryID, set[MovieID]] = defaultdict(set)
    noms: defaultdict[MovieID, int] = defaultdict(int)
    for movie_id, category_id, grouping, is_short, max_noms, runtime in rows:
        data.runtime[movie_id] = runtime
        if is_short:
            data.short_category_size[movie_id] = max_noms
        else:
            _ = data.short_category_size.setdefault(movie_id, None)
        noms[movie_id] += 1
        nominees[category_id].add(movie_id)
        data.category_grouping[category_id] = grouping
    data.noms_per_movie = dict(noms)
    data.category_nominees = dict(nominees)
    return data


def _load_user(user_id: UserID, year: int) -> _UserState:
    with Session() as session:
        statuses = session.execute(
            sa.select(Watchnotice.movie_id, Watchnotice.status)
            .where(Watchnotice.user_id == user_id)
            .where(Watchnotice.year == year)
        ).all()
        picked_then_seen = set(
            session.execute(
                sa.select(WatchEvent.movie_id)
                .where(WatchEvent.user_id == user_id)
                .where(WatchEvent.year == year)
                .where(WatchEvent.old_status == WatchStatus.TODO)
                .where(WatchEvent.new_status == WatchStatus.SEEN)
            ).scalars()
        )
    seen = {m for m, s in statuses if s == WatchStatus.SEEN}
    todo = {m for m, s in statuses if s == WatchStatus.TODO}
    return _UserState(seen=seen, todo=todo, seen_picks=seen & picked_then_seen)


# * Evaluating a goal


def movie_weight(
    year: _YearData, movie_id: MovieID, shorts_are_one_film: bool
) -> float:
    """How much one movie counts toward a movie total, in the user's units.

    The one place this rule lives: with shortsAreOneFilm on, each short is a
    fraction of a film, so seeing 3 of 5 shorts in a category counts as 0.6
    (the same as useMovieCount on the frontend). Otherwise every movie is 1.
    """
    size = year.short_category_size.get(movie_id)
    if shorts_are_one_film and size:
        return 1 / size
    return 1.0


def _selected_categories(
    selector: GoalSelector, year: _YearData
) -> set[CategoryID] | None:
    """The categories a selector covers, or None for selectors that pick movies
    rather than categories (min_noms, picks)."""
    match selector:
        case SelectAll():
            return set(year.category_nominees)
        case SelectCategories(categories=cats):
            return set(cats) & set(year.category_nominees)
        case SelectGrouping(grouping=grouping):
            return {c for c, g in year.category_grouping.items() if g == grouping.value}
        case SelectMinNoms() | SelectPicks():
            return None


def _selected_movies(
    selector: GoalSelector, year: _YearData, user: _UserState
) -> set[MovieID]:
    match selector:
        case SelectMinNoms(n=n):
            return {m for m, count in year.noms_per_movie.items() if count >= n}
        case SelectPicks():
            # Only nominees of this year count, whatever else is marked.
            return (user.todo | user.seen_picks) & set(year.runtime)
        case _:
            categories = _selected_categories(selector, year) or set()
            return set[MovieID]().union(
                *(year.category_nominees[c] for c in categories)
            )


def compute_progress(
    selector: GoalSelector,
    target: GoalTarget,
    year: _YearData,
    user: _UserState,
    shorts_are_one_film: bool,
) -> api_GoalProgress:
    movies = _selected_movies(selector, year, user)
    seen_movies = movies & user.seen
    approximate = False

    if target.kind == GoalTargetKind.CATEGORIES:
        unit = "categories"
        categories = _selected_categories(selector, year) or set()
        available = float(len(categories))
        seen = float(
            sum(1 for c in categories if year.category_nominees[c] <= user.seen)
        )
    elif target.kind == GoalTargetKind.HOURS:
        unit = "hours"
        approximate = any(year.runtime[m] is None for m in movies)
        available = sum(year.runtime[m] or 0 for m in movies) / 60
        seen = sum(year.runtime[m] or 0 for m in seen_movies) / 60
    else:  # movies, or all (counted in movies)
        unit = "movies"
        available = sum(movie_weight(year, m, shorts_are_one_film) for m in movies)
        seen = sum(movie_weight(year, m, shorts_are_one_film) for m in seen_movies)

    goal = available if target.kind == GoalTargetKind.ALL else float(target.value or 0)
    # A small tolerance, since fractions of shorts are floats.
    complete = goal > 0 and seen >= goal - 1e-9
    return api_GoalProgress(
        unit=unit,
        seen=round(seen, 2),
        available=round(available, 2),
        goal=round(goal, 2),
        remaining=round(max(goal - seen, 0.0), 2),
        complete=complete,
        approximate=approximate,
        todoMovieIds=(
            sorted(movies - user.seen) if target.kind == GoalTargetKind.ALL else []
        ),
    )


# * Reading goals


def _to_api(row: Goal, year: _YearData, user: _UserState, shorts: bool) -> api_Goal:
    selector = parse_selector(row.selector)
    target = GoalTarget(kind=GoalTargetKind(row.target_kind), value=row.target_value)
    return api_Goal(
        id=row.goal_id,
        userId=row.user_id,
        year=row.year,
        label=row.label,
        presetKey=row.preset_key,
        selector=selector,
        target=target,
        tier=row.tier,  # pyright: ignore[reportArgumentType]  (validated as GoalTier)
        dropped=row.dropped_at is not None,
        createdAt=row.created_at,
        progress=compute_progress(selector, target, year, user, shorts),
    )


def get_goals(user_id: UserID, year: int) -> list[api_Goal]:
    """A user's goals for a year, oldest first, each with its progress.
    Dropped goals are included and marked dropped."""
    with Session() as session:
        rows = (
            session.execute(
                sa.select(Goal)
                .where(Goal.user_id == user_id)
                .where(Goal.year == year)
                .order_by(Goal.created_at, Goal.goal_id)
            )
            .scalars()
            .all()
        )
    if not rows:
        return []
    year_data = _load_year(year)
    user = _load_user(user_id, year)
    shorts = qu.get_preferences(user_id).shortsAreOneFilm
    return [_to_api(row, year_data, user, shorts) for row in rows]


def get_goal(goal_id: str) -> api_Goal | None:
    with Session() as session:
        row = session.get(Goal, goal_id)
    if row is None:
        return None
    return _to_api(
        row,
        _load_year(row.year),
        _load_user(row.user_id, row.year),
        qu.get_preferences(row.user_id).shortsAreOneFilm,
    )


def goal_owner(goal_id: str) -> UserID | None:
    with Session() as session:
        return session.execute(
            sa.select(Goal.user_id).where(Goal.goal_id == goal_id)
        ).scalar()
