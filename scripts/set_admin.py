"""Promote an existing account from an authorized deployment shell."""

import argparse

from app import db
from sqlalchemy import update

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("email")
args = parser.parse_args()

with db.Session.begin() as session:
    result = session.execute(
        update(db.users)
        .where(db.users.c.email == args.email.strip().lower())
        .values(role="administrator")
    )
    if result.rowcount != 1:
        parser.exit(1, "Create the account through registration first.\n")
print("Administrator role assigned.")
