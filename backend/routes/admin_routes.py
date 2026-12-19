from datetime import datetime
from pathlib import Path
from typing import Any

import sqlalchemy as sa
from fastapi import APIRouter, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session as SASession

from backend.data.db_connections import Session
from backend.data.db_schema import Category, KeyDates, Movie, Nomination
from backend.types.api_schemas import CategoryID, MovieID
from backend.types.my_types import KeyDateKind

router = APIRouter()
page_router = APIRouter()

STATIC_DIR = Path(__file__).parent.parent / "static"


# Both /admin and /admin/: the app sets redirect_slashes=False, and the nginx
# configs disagree on whether they forward the trailing slash.
@page_router.get("", response_class=HTMLResponse)
@page_router.get("/", response_class=HTMLResponse)
async def admin_page():
    """Serve the admin HTML page."""
    return (STATIC_DIR / "admin.html").read_text()


@router.get("/movies")
async def get_admin_movies(year: int) -> list[dict[str, Any]]:
    """Get all movies for a year with all fields for admin editing."""
    with Session() as session:
        movies = (
            session.execute(
                sa.select(Movie).where(Movie.year == year).order_by(Movie.title)
            )
            .scalars()
            .all()
        )
        return [
            {
                "movie_id": m.movie_id,
                "year": m.year,
                "title": m.title,
                "imdb_id": m.imdb_id,
                "movie_db_id": m.movie_db_id,
                "runtime": m.runtime,
                "poster_path": m.poster_path,
                "subtitle_position": m.subtitle_position,
            }
            for m in movies
        ]


@router.put("/movies/{movie_id}")
async def update_admin_movie(movie_id: MovieID, data: dict[str, Any]) -> dict[str, Any]:
    """Update a movie's fields."""
    allowed_fields = {
        "title",
        "imdb_id",
        "movie_db_id",
        "runtime",
        "poster_path",
        "subtitle_position",
    }
    update_data = {k: v for k, v in data.items() if k in allowed_fields}

    with Session() as session:
        _ = session.execute(
            sa.update(Movie).where(Movie.movie_id == movie_id).values(**update_data)
        )
        session.commit()

        movie = session.execute(
            sa.select(Movie).where(Movie.movie_id == movie_id)
        ).scalar_one()
        return {
            "movie_id": movie.movie_id,
            "year": movie.year,
            "title": movie.title,
            "imdb_id": movie.imdb_id,
            "movie_db_id": movie.movie_db_id,
            "runtime": movie.runtime,
            "poster_path": movie.poster_path,
            "subtitle_position": movie.subtitle_position,
        }


def _admin_nomination_rows(
    session: SASession, *conditions: Any
) -> list[dict[str, Any]]:
    """Nominations matching `conditions`, shaped for the admin page."""
    rows = session.execute(
        sa.select(Nomination, Movie.title, Category.short_name)
        .join(Movie, Nomination.movie_id == Movie.movie_id)
        .join(Category, Nomination.category_id == Category.category_id)
        .where(*conditions)
        .order_by(Category.short_name, Movie.title)
    ).all()
    return [
        {
            "nomination_id": n.nomination_id,
            "year": n.year,
            "movie_id": n.movie_id,
            "movie_title": title,
            "category_id": n.category_id,
            "category_name": cat_name,
            "note": n.note,
            "is_winner": n.is_winner,
        }
        for n, title, cat_name in rows
    ]


def _admin_nomination(session: SASession, nomination_id: int) -> dict[str, Any]:
    rows = _admin_nomination_rows(session, Nomination.nomination_id == nomination_id)
    if not rows:
        raise HTTPException(status_code=404, detail="Nomination not found")
    return rows[0]


@router.get("/nominations")
async def get_admin_nominations(year: int) -> list[dict[str, Any]]:
    """Get all nominations for a year with all fields for admin editing."""
    with Session() as session:
        return _admin_nomination_rows(session, Nomination.year == year)


@router.put("/nominations/{nomination_id}")
async def update_admin_nomination(
    nomination_id: int, data: dict[str, Any]
) -> dict[str, Any]:
    """Update a nomination's fields."""
    allowed_fields = {"movie_id", "category_id", "note", "is_winner"}
    update_data = {k: v for k, v in data.items() if k in allowed_fields}
    if "is_winner" in update_data and not isinstance(update_data["is_winner"], bool):
        raise HTTPException(status_code=400, detail="is_winner must be a boolean")

    with Session() as session:
        _ = session.execute(
            sa.update(Nomination)
            .where(Nomination.nomination_id == nomination_id)
            .values(**update_data)
        )
        session.commit()
        return _admin_nomination(session, nomination_id)


@router.post("/nominations")
async def create_admin_nomination(data: dict[str, Any]) -> dict[str, Any]:
    """Create a new nomination."""
    year = data.get("year")
    movie_id = data.get("movie_id")
    category_id = data.get("category_id")
    note = data.get("note") or None
    is_winner = data.get("is_winner", False)

    if not year or not movie_id or not category_id:
        raise HTTPException(
            status_code=400, detail="year, movie_id, and category_id are required"
        )
    if not isinstance(is_winner, bool):
        raise HTTPException(status_code=400, detail="is_winner must be a boolean")

    with Session() as session:
        new_nom = Nomination(
            year=int(year),
            movie_id=movie_id,
            category_id=category_id,
            note=note,
            is_winner=is_winner,
        )
        session.add(new_nom)
        session.commit()
        session.refresh(new_nom)
        return _admin_nomination(session, new_nom.nomination_id)


class CategoryWinners(BaseModel):
    category_id: CategoryID
    # The winning nominations (usually one; more for a tie). Empty clears the
    # category, i.e. marks its results as not yet announced.
    nomination_ids: list[int]


class SetWinnersRequest(BaseModel):
    year: int
    categories: list[CategoryWinners]


@router.put("/winners")
async def set_winners(request: SetWinnersRequest) -> list[dict[str, Any]]:
    """
    Set the winners of whole categories for a year, in one transaction.

    In each listed category, the given nominations become winners and every other
    nomination in that category and year becomes a non-winner. Categories not
    listed are left alone. Sending the same body again changes nothing, so a
    mistake is fixed by resending. Returns the affected categories' nominations.
    """
    category_ids = [c.category_id for c in request.categories]
    if len(set(category_ids)) != len(category_ids):
        raise HTTPException(status_code=400, detail="A category is listed twice")

    with Session() as session:
        errors: list[str] = []
        for cat in request.categories:
            existing = set(
                session.execute(
                    sa.select(Nomination.nomination_id).where(
                        Nomination.year == request.year,
                        Nomination.category_id == cat.category_id,
                    )
                )
                .scalars()
                .all()
            )
            stray = sorted(set(cat.nomination_ids) - existing)
            if stray:
                errors.append(
                    f"{cat.category_id}: nominations {stray} are not in this "
                    f"category for {request.year}"
                )
        if errors:
            raise HTTPException(status_code=400, detail=errors)

        for cat in request.categories:
            _ = session.execute(
                sa.update(Nomination)
                .where(
                    Nomination.year == request.year,
                    Nomination.category_id == cat.category_id,
                )
                .values(is_winner=Nomination.nomination_id.in_(cat.nomination_ids))
            )
        session.commit()

        return _admin_nomination_rows(
            session,
            Nomination.year == request.year,
            Nomination.category_id.in_(category_ids),
        )


@router.get("/categories")
async def get_admin_categories() -> list[dict[str, Any]]:
    """Get all categories for dropdowns."""
    with Session() as session:
        categories = (
            session.execute(sa.select(Category).order_by(Category.short_name))
            .scalars()
            .all()
        )
        return [
            {"category_id": c.category_id, "short_name": c.short_name}
            for c in categories
        ]


def _key_date_dict(k: KeyDates) -> dict[str, Any]:
    return {
        "key_date_id": k.key_date_id,
        "timestamp": k.timestamp,
        "description": k.description,
        "kind": k.kind,
    }


def _parse_key_date_kind(value: Any) -> str | None:
    """A KeyDateKind value, or None (sent as null or "") for a plain countdown date."""
    if value is None or value == "":
        return None
    try:
        return KeyDateKind(value).value
    except ValueError:
        allowed = ", ".join(k.value for k in KeyDateKind)
        raise HTTPException(
            status_code=400, detail=f"kind must be one of {allowed}, or empty"
        )


@router.get("/key-dates")
async def get_admin_key_dates() -> list[dict[str, Any]]:
    """Get all key dates for admin editing."""
    with Session() as session:
        key_dates = (
            session.execute(sa.select(KeyDates).order_by(KeyDates.timestamp))
            .scalars()
            .all()
        )
        return [_key_date_dict(k) for k in key_dates]


@router.post("/key-dates")
async def create_admin_key_date(data: dict[str, Any]) -> dict[str, Any]:
    """Create a new key date."""
    # Expect 'date' (YYYY-MM-DD or ISO) and 'description'
    date_str = data.get("date")
    description = data.get("description", "")

    if not isinstance(date_str, str):
        raise HTTPException(
            status_code=400, detail="Date is required and must be a string"
        )

    try:
        timestamp = datetime.fromisoformat(date_str)
    except (ValueError, TypeError):
        # Fallback for simple date string if fromisoformat is strict or fails
        try:
            timestamp = datetime.strptime(date_str, "%Y-%m-%d")
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid date format")

    with Session() as session:
        new_kd = KeyDates(
            timestamp=timestamp,
            description=str(description),
            kind=_parse_key_date_kind(data.get("kind")),
        )
        session.add(new_kd)
        session.commit()
        session.refresh(new_kd)
        return _key_date_dict(new_kd)


@router.put("/key-dates/{key_date_id}")
async def update_admin_key_date(
    key_date_id: int, data: dict[str, Any]
) -> dict[str, Any]:
    """Update a key date."""
    updates = {}
    if "description" in data:
        updates["description"] = data["description"]
    if "kind" in data:
        updates["kind"] = _parse_key_date_kind(data["kind"])

    if "date" in data:
        date_str = data["date"]
        if isinstance(date_str, str):
            try:
                updates["timestamp"] = datetime.fromisoformat(date_str)
            except (ValueError, TypeError):
                try:
                    updates["timestamp"] = datetime.strptime(date_str, "%Y-%m-%d")
                except Exception:
                    pass

    if not updates:
        return {}  # or error

    with Session() as session:
        _ = session.execute(
            sa.update(KeyDates)
            .where(KeyDates.key_date_id == key_date_id)
            .values(**updates)
        )
        session.commit()

        kd = session.execute(
            sa.select(KeyDates).where(KeyDates.key_date_id == key_date_id)
        ).scalar_one()
        return _key_date_dict(kd)
