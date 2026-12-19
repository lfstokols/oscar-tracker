import logging
import xml.etree.ElementTree as ET
from datetime import date, datetime, time

import httpx

import backend.data.mutations as mu
import backend.data.queries as qu
import backend.utils.oscar_season as oscar_season
from backend.types.api_schemas import MovieID, UserID
from backend.types.my_types import MovieDbID, WatchEventSource, WatchStatus


async def update_user_watchlist(user_id: UserID) -> int:
    """
    Mark as seen every current-year nominee in the user's Letterboxd RSS feed.
    Each newly seen film is recorded in watch_events, dated by its diary entry.

    Returns: how many statuses changed (0 if everything found was already seen).
    """
    current_year = oscar_season.current_year()
    found = await get_movie_list_from_rss(user_id, current_year)
    changed = 0
    for movie_id, watched_on in found.items():
        logging.debug(f"Marking {movie_id} seen for {user_id} (watched {watched_on})")
        if mu.set_watch_status(
            current_year,
            user_id,
            movie_id,
            WatchStatus.SEEN,
            WatchEventSource.LETTERBOXD,
            occurred_at=diary_time(watched_on),
        ):
            changed += 1
    return changed


def diary_time(watched_on: date | None) -> datetime | None:
    """A diary date as a time: noon, so it stays on that calendar day in any
    nearby timezone (see WatchEvent.occurred_at)."""
    return datetime.combine(watched_on, time(12)) if watched_on else None


# Namespaces of the <tmdb:movieId> and <letterboxd:watchedDate> elements.
TMDB_NS = "https://themoviedb.org"
LETTERBOXD_NS = "https://letterboxd.com"


async def fetch_rss(account: str) -> ET.Element:
    """Raises httpx.HTTPError on a failed request or a non-2xx response,
    ET.ParseError if the body isn't XML."""
    async with httpx.AsyncClient(timeout=httpx.Timeout(10.0)) as client:
        response = await client.get(f"https://letterboxd.com/{account}/rss/")
    # A Cloudflare challenge or missing account must fail loudly, not parse
    # as an empty feed.
    _ = response.raise_for_status()
    return ET.fromstring(response.content)


def parse_rss(root: ET.Element) -> dict[MovieDbID, date | None]:
    """TMDB id -> the earliest diary date the feed shows for that film, or None
    if none of its entries has one (e.g. a review not logged as a watch)."""
    items = root.findall("./channel/item")
    logging.debug(f"Found {len(items)} items in the RSS feed.")
    watched: dict[MovieDbID, date | None] = {}
    for item in items:
        # Lists and other non-film entries have no TMDB id.
        movie_id = item.findtext(f"{{{TMDB_NS}}}movieId")
        if not movie_id:
            continue
        watched_on = parse_diary_date(item.findtext(f"{{{LETTERBOXD_NS}}}watchedDate"))
        key = int(movie_id)
        earlier = watched.get(key)
        if key not in watched or (
            watched_on is not None and (earlier is None or watched_on < earlier)
        ):
            watched[key] = watched_on
    return watched


def parse_diary_date(text: str | None) -> date | None:
    if not text:
        return None
    try:
        return date.fromisoformat(text)
    except ValueError:
        logging.warning(f"Unreadable Letterboxd watchedDate {text!r}")
        return None


async def get_movie_list_from_rss(
    user_id: UserID, year: int
) -> dict[MovieID, date | None]:
    """
    For a given user, find the given year's nominees in their Letterboxd RSS feed.

    Returns: movie id (e.g. mov_123aef) -> diary date, or None if undated.
    """
    # * compute parameters
    account = (await qu.get_my_user_data(user_id)).get("letterboxd")
    if account is None:
        return {}
    # * fetch the data
    mdb_watched = parse_rss(await fetch_rss(account))
    logging.debug(
        f"While checking RSS for {user_id}, found {len(mdb_watched)} movie IDs listed on the page."
        f"For example: {list(mdb_watched)[:3]}"
    )
    # * identify the movies
    movies = qu.get_movies(year)
    sample_data: list[list[MovieID | None]] = [
        [m.movie_id, m.movie_db_id] for m in movies[:3]
    ]
    sample_strings = [f"{x[0]}: {type(x[1])} {x[1]}" for x in sample_data]
    logging.debug(f"The movie data has tmdb ids like {', '.join(sample_strings)}")
    my_watched = {
        movie.movie_id: mdb_watched[int(movie.movie_db_id)]
        for movie in movies
        if movie.movie_db_id is not None and int(movie.movie_db_id) in mdb_watched
    }
    logging.debug(
        f"Of those {len(mdb_watched)} movie IDs listed on the page, {len(my_watched)} matched movies in my database."
    )
    # movie_id is already validated by the ORM TypeDecorator
    return my_watched
