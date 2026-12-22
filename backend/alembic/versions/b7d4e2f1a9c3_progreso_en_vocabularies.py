"""agregar campos de progreso a vocabularies

Revision ID: b7d4e2f1a9c3
Revises: a2f9c1d7e4b0
Create Date: 2026-12-22 18:10:00.000000

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'b7d4e2f1a9c3'
down_revision: str | Sequence[str] | None = 'a2f9c1d7e4b0'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('vocabularies', sa.Column('page_number', sa.Integer(), nullable=True))
    op.execute(
        "UPDATE vocabularies SET page_number = pages.page_number "
        "FROM pages WHERE pages.id = vocabularies.pages_id"
    )
    op.alter_column('vocabularies', 'page_number', nullable=False)
    op.create_index(op.f('ix_vocabularies_page_number'), 'vocabularies', ['page_number'], unique=False)
    op.add_column(
        'vocabularies',
        sa.Column('mastery_level', sa.Integer(), server_default='0', nullable=False),
    )
    op.add_column('vocabularies', sa.Column('last_reviewed_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column(
        'vocabularies',
        sa.Column('attempts', sa.Integer(), server_default='0', nullable=False),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('vocabularies', 'attempts')
    op.drop_column('vocabularies', 'last_reviewed_at')
    op.drop_column('vocabularies', 'mastery_level')
    op.drop_index(op.f('ix_vocabularies_page_number'), table_name='vocabularies')
    op.drop_column('vocabularies', 'page_number')
