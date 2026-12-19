"""
Letterboxd member search and avatars, via api.letterboxd.com.

letterboxd.com's HTML pages sit behind a Cloudflare challenge (403 for any
server-side client since Dec 2026), so we can't scrape them. The JSON API's
search endpoint answers without auth. Officially the API wants a registered
key and signed requests, so this unauthenticated access could go away; if it
does, register for a key and sign these requests.
"""

import logging
import time
from typing import Any, TypedDict

import httpx

API_SEARCH_URL = "https://api.letterboxd.com/api/v0/search"
TIMEOUT = httpx.Timeout(10.0)
AVATAR_TTL_SECONDS = 6 * 60 * 60


class LetterboxdMember(TypedDict):
    username: str
    displayName: str
    avatar: str | None


def _pick_avatar(member: dict[str, Any]) -> str | None:
    """Smallest avatar that is at least 100px wide, else the largest there is."""
    sizes = (member.get("avatar") or {}).get("sizes") or []
    sizes = sorted(sizes, key=lambda s: s.get("width", 0))
    for size in sizes:
        if size.get("width", 0) >= 100:
            return size.get("url")
    return sizes[-1].get("url") if sizes else None


async def search_members(term: str, limit: int = 10) -> list[LetterboxdMember]:
    """Search Letterboxd members. Raises httpx.HTTPError if the API fails."""
    params: dict[str, str | int] = {
        "input": term,
        "include": "MemberSearchItem",
        "perPage": limit,
    }
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        response = (await client.get(API_SEARCH_URL, params=params)).raise_for_status()
    results: list[LetterboxdMember] = []
    for item in response.json().get("items", []):
        member = item.get("member")
        if item.get("type") != "MemberSearchItem" or not member:
            continue
        results.append(
            {
                "username": member["username"],
                "displayName": member.get("displayName") or "",
                "avatar": _pick_avatar(member),
            }
        )
    return results


# username (lowercased) -> (fetched_at, avatar url or None)
_avatar_cache: dict[str, tuple[float, str | None]] = {}


async def get_avatar(username: str) -> str | None:
    """
    Avatar URL for an exact Letterboxd username, or None if the user can't be
    found or the API fails. Cached, since every user listing asks for these.
    """
    key = username.lower()
    cached = _avatar_cache.get(key)
    if cached and time.monotonic() - cached[0] < AVATAR_TTL_SECONDS:
        return cached[1]
    try:
        members = await search_members(username, limit=5)
    except (httpx.HTTPError, ValueError, KeyError) as e:
        logging.error(f"Error getting Letterboxd avatar for {username}: {e}")
        return cached[1] if cached else None
    avatar = next((m["avatar"] for m in members if m["username"].lower() == key), None)
    _avatar_cache[key] = (time.monotonic(), avatar)
    return avatar
