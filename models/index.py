from models.user import users
from config.db import engine, meta
from models.user import address

meta.create_all(engine)

