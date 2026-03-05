from sqlalchemy import Table, Column, Integer, String, ForeignKey
from config.db import meta

users = Table(
    "users",
    meta,
    Column("id", Integer, primary_key=True),
    Column("name", String(255)),
    Column("email", String(255)),
    Column("password", String(255))
)

address = Table(
    "address",
    meta,
    Column("id", Integer, primary_key=True),
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("address", String(255))
)