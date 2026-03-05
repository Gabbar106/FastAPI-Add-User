from fastapi import FastAPI
from fastapi import HTTPException
from config.db import engine
from models.index import users
from models.index import address
from fastapi.middleware.cors import CORSMiddleware
from schema.user import User
from schema.user import UserLogin
from schema.user import addressCreate
import bcrypt
from auth.auth import create_access_token
from sqlalchemy import or_

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:8000"
        ],  # React and RelationShip URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def read_root():
    with engine.connect() as conn:
        result = conn.execute(users.select())
        return result.mappings().all()


@app.post("/user")
async def create_user(user: User):
    with engine.begin() as conn:
        find = conn.execute(users.select().where(users.c.email == user.email)).fetchone()
        if find:
            raise HTTPException(status_code=400, detail="Email already registered")
        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(user.password.encode('utf-8'), salt)
        conn.execute(
            users.insert().values(
                name=user.name,
                email=user.email,
                password=hashed_password.decode('utf-8')
            )
        )
    return {"message": "User created successfully"}


@app.post("/login")
async def login(user: UserLogin):
    with engine.connect() as conn:
        result = conn.execute(
            users.select().where(users.c.email == user.email)
        )
        db_user = result.fetchone()
        stored = db_user._mapping["password"].encode('utf-8')
        input_password = user.password.encode('utf-8')

        #creating token
        if db_user is None:
            raise HTTPException(status_code=404, detail="User not found")
        token = create_access_token(
            data = {"sub":str(db_user._mapping["id"])}
        )
        if stored == input_password:
            return {
            "email":user.email,
            "password":user.password,
            "token": token
        }
        if not bcrypt.checkpw(input_password, stored) :
            raise HTTPException(status_code=401, detail="Invalid password")

        return {
            "email":user.email,
            "password":user.password,
            "token": token
        }

from fastapi import HTTPException

@app.get("/user/{user_id}")
async def read_user(user_id: int):
    with engine.connect() as conn:
        result = conn.execute(users.select().where(users.c.id == user_id))
        add = conn.execute(address.select().where(address.c.user_id == user_id))

        user = result.fetchone()
        allAddress = add.fetchall()

        if user is None:
            raise HTTPException(status_code=404, detail="User not found")

        user_dict = dict(user._mapping)

        address_list = [dict(addr._mapping) for addr in allAddress]

        user_dict["addresses"] = address_list

        return user_dict


@app.put("/user/{user_id}")
async def update_user(user_id: int, user: User):
    with engine.begin() as conn:

        # Check if user exists
        result = conn.execute(
            users.select().where(users.c.id == user_id)
        )
        existing_user = result.fetchone()

        if existing_user is None:
            raise HTTPException(status_code=404, detail="User not found")

        # Update user
        conn.execute(
            users.update()
            .where(users.c.id == user_id)
            .values(
                name=user.name,
                email=user.email,
                password=user.password
            )
        )

    return {"message": "User updated successfully"}

@app.delete("/user/{user_id}")
async def delete_user(user_id: int):
    with engine.begin() as conn:
        # Check if user exists
        result = conn.execute(
            users.select().where(users.c.id == user_id)
        )
        existing_user = result.fetchone()

        if existing_user is None:
            raise HTTPException(status_code=404, detail="User not found")

        # Delete user
        conn.execute(
            users.delete().where(users.c.id == user_id)
        )

    return {"message": "User deleted successfully"}

@app.get("/address/{user_id}")
async def get_address(user_id: int):
    with engine.connect() as conn:
        query = address.select().where(address.c.user_id == user_id)
        result = conn.execute(query)
        rows = result.fetchall()

        return [dict(row._mapping) for row in rows]
    
@app.post("/address")
async def add_address(data: addressCreate):

    with engine.begin() as conn:

        query = address.insert().values(
            user_id=data.user_id,
            address=data.address
        )

        conn.execute(query)
        conn.commit()

        return {"message": "Address added successfully"}

@app.get("/search")
async def search_user(query: str):
    with engine.connect() as conn:

        result = conn.execute(
            users.select().where(
                or_(
                    users.c.name.ilike(f"%{query}%"),
                    users.c.email.ilike(f"%{query}%"),
                    users.c.id.ilike(f"%{query}%")
                )
            )
        )

        rows = result.fetchall()

        return [dict(row._mapping) for row in rows]