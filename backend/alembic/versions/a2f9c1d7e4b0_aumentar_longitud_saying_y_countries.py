"""aumentar longitud saying y countries

Revision ID: a2f9c1d7e4b0
Revises: 1b2c3d4e5f6a
Create Date: 2026-12-22 08:50:00.000000

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'a2f9c1d7e4b0'
down_revision: str | Sequence[str] | None = '1b2c3d4e5f6a'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column('sayings', 'saying',
               existing_type=sa.VARCHAR(length=45),
               type_=sa.String(length=100),
               existing_nullable=False)
    op.alter_column('countries', 'country',
               existing_type=sa.VARCHAR(length=30),
               type_=sa.String(length=60),
               existing_nullable=False)
    op.alter_column('countries', 'adjective',
               existing_type=sa.VARCHAR(length=30),
               type_=sa.String(length=60),
               existing_nullable=False)
    op.alter_column('countries', 'person',
               existing_type=sa.VARCHAR(length=30),
               type_=sa.String(length=60),
               existing_nullable=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column('countries', 'person',
               existing_type=sa.String(length=60),
               type_=sa.VARCHAR(length=30),
               existing_nullable=False)
    op.alter_column('countries', 'adjective',
               existing_type=sa.String(length=60),
               type_=sa.VARCHAR(length=30),
               existing_nullable=False)
    op.alter_column('countries', 'country',
               existing_type=sa.String(length=60),
               type_=sa.VARCHAR(length=30),
               existing_nullable=False)
    op.alter_column('sayings', 'saying',
               existing_type=sa.String(length=100),
               type_=sa.VARCHAR(length=45),
               existing_nullable=False)
