import logging
import xml.etree.ElementTree as ET

import httpx

import backend.data.mutations as mu
import backend.data.queries as qu
import backend.utils.oscar_season as oscar_season
from backend.types.api_schemas import MovieID, UserID
from backend.types.my_types import MovieDbID, WatchStatus


async def update_user_watchlist(user_id: UserID) -> bool:
    """
    For a given user, check their letterboxd rss for relevant movies
    and update their watchlist.
    Also updates the last_check timestamp to only check for new movies.

    Returns: True if new movies were found, False otherwise.
    """
    current_year = oscar_season.current_year()
    idlist = await get_movie_list_from_rss(user_id, current_year)
    # * add to watchlist
    for id in idlist:
        logging.debug(f"Adding {id} to watchlist for {user_id}")
        mu.add_watchlist_entry(current_year, user_id, id, WatchStatus(WatchStatus.SEEN))
    if len(idlist) > 0:
        return True
    return False


# Namespace of the <tmdb:movieId> element in Letterboxd's feed.
TMDB_NS = "https://themoviedb.org"


async def fetch_rss(account: str) -> ET.Element:
    """Raises httpx.HTTPError on a failed request or a non-2xx response,
    ET.ParseError if the body isn't XML."""
    async with httpx.AsyncClient(timeout=httpx.Timeout(10.0)) as client:
        response = await client.get(f"https://letterboxd.com/{account}/rss/")
    # A Cloudflare challenge or missing account must fail loudly, not parse
    # as an empty feed.
    _ = response.raise_for_status()
    return ET.fromstring(response.content)


def parse_rss(root: ET.Element) -> list[MovieDbID]:
    items = root.findall("./channel/item")
    logging.debug(f"Found {len(items)} items in the RSS feed.")
    movie_ids: list[MovieDbID] = []
    for item in items:
        # Lists and other non-film entries have no TMDB id.
        movie_id = item.findtext(f"{{{TMDB_NS}}}movieId")
        if not movie_id:
            continue
        movie_ids.append(int(movie_id))
    return movie_ids


async def get_movie_list_from_rss(user_id: UserID, year: int) -> list[MovieID]:
    """
    For a given user, check their letterboxd rss for relevant movies
    and return a list of movies.

    Returns: A list of movies ids (e.g. mov_123aef).
    """
    # * compute parameters
    account = (await qu.get_my_user_data(user_id)).get("letterboxd")
    if account is None:
        return []
    # * fetch the data
    mdb_id_list = parse_rss(await fetch_rss(account))
    logging.debug(
        f"While checking RSS for {user_id}, found {len(mdb_id_list)} movie IDs listed on the page."
        f"For example: {mdb_id_list[:3]}"
    )
    # * identify the movies
    movies = qu.get_movies(year)
    sample_data: list[list[MovieID | None]] = [
        [m.movie_id, m.movie_db_id] for m in movies[:3]
    ]
    sample_strings = [f"{x[0]}: {type(x[1])} {x[1]}" for x in sample_data]
    logging.debug(f"The movie data has tmdb ids like {', '.join(sample_strings)}")
    my_id_list = [
        movie.movie_id
        for movie in movies
        if movie.movie_db_id is not None and int(movie.movie_db_id) in mdb_id_list
    ]
    logging.debug(
        f"Of those {len(mdb_id_list)} movie IDs listed on the page, {len(my_id_list)} matched movies in my database."
    )
    # movie_id is already validated by the ORM TypeDecorator
    return my_id_list
