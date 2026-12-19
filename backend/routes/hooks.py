import logging

from fastapi import APIRouter

from backend.routing_lib import request_parser as parser
from backend.scheduled_tasks.check_rss import update_user_watchlist
from backend.types.api_schemas import Primitive

router = APIRouter()


@router.get("/force-refresh")
async def force_refresh(user_id: parser.ActiveUserID) -> dict[str, Primitive]:
    logging.info("got a force refresh")
    changed = await update_user_watchlist(user_id)
    return {"message": "Watchlist updated", "changedEntries": changed}
