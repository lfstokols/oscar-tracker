import logging
import os
import sys
from contextlib import asynccontextmanager
from pathlib import Path

# * Make `backend` importable and set ROOT_DIR before importing env_reader,
# * which requires it, so `python backend/devserver.py` works without either.
# * A ROOT_DIR set by the caller (prod's asgi.py) wins.
sys.path.append(str(Path(__file__).parent.parent))
if "ROOT_DIR" not in os.environ:
    os.environ["ROOT_DIR"] = str(Path(__file__).parent.parent)

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import Depends, FastAPI
from starlette.middleware.sessions import (
    SessionMiddleware as StarletteSessionMiddleware,
)

import backend.utils.env_reader as env
from backend.auth.session import require_admin
from backend.routes.admin_routes import page_router as admin_page_router
from backend.routes.database_routes import router as oscars_router
from backend.routing_lib.error_handling import apply_error_handling
from backend.routing_lib.user_session import SessionMiddleware as MySessionMiddleware
from backend.scheduled_tasks.scheduling import register_jobs
from backend.utils.logging_config import setup_logging

# * Setup logging

setup_logging(env.LOG_PATH)

DEVSERVER_PORT = env.DEVSERVER_PORT  # ! Gunicorn breaks without this!!!
logging.info(f"The port should be {DEVSERVER_PORT}.")
if not env.RESEND_API_KEY and not env.RUN_DEBUG:
    logging.error(
        "RESEND_API_KEY is not set: login codes will only be written to the log, "
        "so nobody can log in."
    )


# Setup scheduler
scheduler = AsyncIOScheduler()
register_jobs(scheduler)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    scheduler.start()
    yield
    # Shutdown
    scheduler.shutdown()


app = FastAPI(lifespan=lifespan, redirect_slashes=False)

# Include the API routes
app.include_router(oscars_router, prefix="/api")
app.include_router(
    admin_page_router, prefix="/admin", dependencies=[Depends(require_admin)]
)


# Middleware runs in REVERSE order of registration
# StarletteSessionMiddleware must run first to create request.session
app.add_middleware(MySessionMiddleware)
app.add_middleware(
    StarletteSessionMiddleware,
    secret_key=env.FLASK_SECRET_KEY,
    # Each response re-sends the cookie, so this is 90 days since last visit.
    max_age=90 * 24 * 60 * 60,
    same_site="lax",
    https_only=env.SESSION_COOKIE_SECURE,
)


apply_error_handling(app)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "backend.devserver:app",
        host="0.0.0.0",
        port=env.DEVSERVER_PORT,
        log_level="info" if env.RUN_DEBUG else "warning",
        reload=env.RUN_DEBUG,
    )
