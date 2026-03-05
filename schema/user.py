from pydantic import BaseModel,EmailStr,Field
from typing import Optional,Annotated


class User(BaseModel):
    # id: int
    name: Annotated[str,Field(min_length = 2,max_length = 50)]
    email: Annotated[EmailStr,Field(max_length = 100)]
    password: Annotated[str,Field(min_length = 2,max_length = 100)]

# If I use the Patch in as the method
# class User(BaseModel):
#     name: Optional[str] = None
#     email: Optional[str] = None
#     password: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class addressCreate(BaseModel):
    user_id:int
    address:str