"""Private generated quizzes

Revision ID: 94c2acb0a25b
Revises: d5aa1dada3ce
Create Date: 2026-12-08 10:19:26.249274

"""

from collections.abc import Sequence

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "94c2acb0a25b"
down_revision: str | Sequence[str] | None = "d5aa1dada3ce"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        "ALTER TABLE quizzes ADD COLUMN owner_id INTEGER CONSTRAINT fk_quizzes_owner REFERENCES users(id) ON DELETE CASCADE"
    )
    op.create_index("ix_quizzes_owner_id", "quizzes", ["owner_id"])


def downgrade() -> None:
    op.drop_index("ix_quizzes_owner_id", table_name="quizzes")
    op.drop_column("quizzes", "owner_id")
