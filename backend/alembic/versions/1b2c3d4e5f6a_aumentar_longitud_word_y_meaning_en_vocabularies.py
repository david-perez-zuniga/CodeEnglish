"""aumentar longitud word y meaning en vocabularies

Revision ID: 1b2c3d4e5f6a
Revises: 00a228affb1e
Create Date: 2026-08-13 21:10:00.000000

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = '1b2c3d4e5f6a'
down_revision: str | Sequence[str] | None = '00a228affb1e'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column('vocabularies', 'word',
               existing_type=sa.VARCHAR(length=30),
               type_=sa.String(length=100),
               existing_nullable=False)
    op.alter_column('vocabularies', 'meaning',
               existing_type=sa.VARCHAR(length=35),
               type_=sa.String(length=255),
               existing_nullable=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column('vocabularies', 'meaning',
               existing_type=sa.String(length=255),
               type_=sa.VARCHAR(length=35),
               existing_nullable=False)
    op.alter_column('vocabularies', 'word',
               existing_type=sa.String(length=100),
               type_=sa.VARCHAR(length=30),
               existing_nullable=False)
