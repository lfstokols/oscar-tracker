import logging

import sqlalchemy as sa
import sqlalchemy.orm as sa_orm
from sqlalchemy.pool import NullPool

from backend.data.db_schema import DB_PATH, Base

try:
    if DB_PATH is None:
        logging.error(
            "No database path found in db_schema.py when importing db_connections"
        )
        raise Exception("No database path provided")
    if not DB_PATH.exists():
        logging.warning(f"Database file {DB_PATH} does not exist, creating it")
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        DB_PATH.touch()
    engine = sa.create_engine(
        f"sqlite:///{DB_PATH}",
        connect_args={"check_same_thread": False, "timeout": 30},
        poolclass=NullPool,
    )
except Exception as e:
    logging.error(f"Error creating engine: {e}")
    raise

try:
    Base.metadata.create_all(engine)
except Exception as e:
    logging.error(f"Error creating engine: {e}")
    raise
try:
    with engine.connect() as conn:
        # Read the result: an unfinished PRAGMA statement keeps its lock, and on a
        # DB not yet in WAL mode that locked out every other connection.
        mode = conn.exec_driver_sql("PRAGMA journal_mode=WAL").scalar_one()
    if mode != "wal":
        logging.warning(f"Could not switch the database to WAL; mode is {mode}")
except Exception as e:
    logging.error(f"Error setting journal mode: {e}")


Session = sa_orm.sessionmaker(bind=engine)
