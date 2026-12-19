from backend.data.db_schema import Base
import os
import subprocess
import sys
from logging.config import fileConfig
from pathlib import Path

from sqlalchemy import engine_from_config, make_url, pool

from alembic import context
from alembic.script import write_hooks

os.environ["ROOT_DIR"] = str(Path(__file__).parent.parent)
sys.path.append(os.environ["ROOT_DIR"])


@write_hooks.register("pin_head")
def pin_head(filename: str, options: dict[str, str]) -> None:
    """Record a new revision in alembic/HEAD (see scripts/migration_head.py).

    Runs under alembic's own interpreter, so it works however alembic was
    started (poetry run, an activated venv, or .venv/bin/alembic).
    """
    script = Path(os.environ["ROOT_DIR"]) / "scripts" / "migration_head.py"
    _ = subprocess.run([sys.executable, str(script), "--write"], check=True)


# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# add your model's MetaData object here
# for 'autogenerate' support

target_metadata = Base.metadata

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.


def get_url() -> str:
    """Get database URL, allowing -x sqlalchemy.url=... override."""
    x_args = context.get_x_argument(as_dictionary=True)
    url = x_args.get("sqlalchemy.url") or config.get_main_option("sqlalchemy.url")
    if url is None:
        raise ValueError("sqlalchemy.url is not set")
    # The local DB dir is gitignored, so it may not exist yet (fresh clone, CI).
    # SQLite creates the file but not its parent directory.
    db_file = make_url(url).database
    if url.startswith("sqlite") and db_file and db_file != ":memory:":
        Path(db_file).parent.mkdir(parents=True, exist_ok=True)
    return url


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        render_as_batch=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.

    """
    configuration = config.get_section(config.config_ini_section, {})
    configuration["sqlalchemy.url"] = get_url()
    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            render_as_batch=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
