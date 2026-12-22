"""agregar campos de progreso a los demás módulos

Revision ID: c4e8f2a6b1d9
Revises: b7d4e2f1a9c3
Create Date: 2026-12-22 19:30:00.000000

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'c4e8f2a6b1d9'
down_revision: str | Sequence[str] | None = 'b7d4e2f1a9c3'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

TABLES = ('verbs', 'synonyms', 'sayings', 'countries', 'idioms')


def upgrade() -> None:
    """Upgrade schema."""
    for table in TABLES:
        op.add_column(table, sa.Column('page_number', sa.Integer(), nullable=True))
        op.execute(
            f"UPDATE {table} SET page_number = pages.page_number "
            f"FROM pages WHERE pages.id = {table}.pages_id"
        )
        op.alter_column(table, 'page_number', nullable=False)
        op.create_index(op.f(f'ix_{table}_page_number'), table, ['page_number'], unique=False)
        op.add_column(
            table,
            sa.Column('mastery_level', sa.Integer(), server_default='0', nullable=False),
        )
        op.add_column(table, sa.Column('last_reviewed_at', sa.DateTime(timezone=True), nullable=True))
        op.add_column(
            table,
            sa.Column('attempts', sa.Integer(), server_default='0', nullable=False),
        )


def downgrade() -> None:
    """Downgrade schema."""
    for table in reversed(TABLES):
        op.drop_column(table, 'attempts')
        op.drop_column(table, 'last_reviewed_at')
        op.drop_column(table, 'mastery_level')
        op.drop_index(op.f(f'ix_{table}_page_number'), table_name=table)
        op.drop_column(table, 'page_number')
