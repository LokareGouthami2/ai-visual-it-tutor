from alembic import context
from app.db import engine, meta


def run():
    if context.is_offline_mode():
        context.configure(url=engine.url, target_metadata=meta, literal_binds=True)
        with context.begin_transaction():
            context.run_migrations()
        return
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=meta)
        with context.begin_transaction():
            context.run_migrations()


run()
