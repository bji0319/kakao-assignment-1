from datetime import datetime, timezone
import os
from pathlib import Path
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import Boolean, Column, DateTime, Integer, String, create_engine, select
from sqlalchemy.orm import Session, declarative_base, sessionmaker


# DB setting
def load_env_file(path: Path) -> None:
    if not path.exists():
        return

    for line in path.read_text(encoding="utf-8").splitlines():
        stripped_line = line.strip()
        if not stripped_line or stripped_line.startswith("#") or "=" not in stripped_line:
            continue

        key, value = stripped_line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


def require_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"{name} environment variable is required.")
    return value


load_env_file(Path(__file__).with_name(".env.local"))

DATABASE_URL = require_env("DATABASE_URL")
CORS_ORIGINS = [
    origin.strip()
    for origin in require_env("CORS_ORIGINS").split(",")
    if origin.strip()
]

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
DATE_KEY_PATTERN = r"^\d{4}-\d{2}-\d{2}$"
DATE_KEY_FORMAT = "%Y-%m-%d"


# SQLAlchemy model
class Todo(Base):
    __tablename__ = "todos"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String(255), nullable=False)
    is_completed = Column(Boolean, default=False, nullable=False)
    date = Column(String(10), index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False)
    updated_at = Column(DateTime(timezone=True), nullable=False)


# Pydantic schemas
class TodoDatePayload(BaseModel):
    date: str = Field(pattern=DATE_KEY_PATTERN)

    @field_validator("date")
    @classmethod
    def validate_date(cls, value: str) -> str:
        return validate_date_key(value)


class TodoCreate(TodoDatePayload):
    text: str = Field(min_length=1, max_length=255)


class TodoUpdate(TodoDatePayload):
    text: str = Field(min_length=1, max_length=255)
    is_completed: bool = Field(alias="isCompleted")

    model_config = ConfigDict(populate_by_name=True)


class TodoResponse(BaseModel):
    id: int
    text: str
    is_completed: bool = Field(alias="isCompleted")
    date: str
    created_at: datetime = Field(alias="createdAt")
    updated_at: datetime = Field(alias="updatedAt")

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


# FastAPI app and CORS setting
app = FastAPI(title="Todo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


# DB session dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


DBSession = Annotated[Session, Depends(get_db)]
TodoStatus = Literal["all", "active", "completed"]


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def validate_not_blank(text: str) -> str:
    stripped_text = text.strip()
    if not stripped_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Todo 내용은 비워둘 수 없습니다.",
        )
    return stripped_text


def validate_date_key(value: str) -> str:
    try:
        datetime.strptime(value, DATE_KEY_FORMAT)
    except ValueError as exc:
        raise ValueError("date must be a valid YYYY-MM-DD date.") from exc

    return value


def validate_query_date(value: str) -> str:
    try:
        return validate_date_key(value)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="date must be a valid YYYY-MM-DD date.",
        ) from exc


def get_todo_or_404(todo_id: int, db: Session) -> Todo:
    todo = db.get(Todo, todo_id)
    if todo is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo를 찾을 수 없습니다.",
        )
    return todo


# CRUD endpoints
@app.get("/")
def root():
    return {"message": "Hello World"}


@app.get("/todos", response_model=list[TodoResponse])
def read_todos(
    db: DBSession,
    date: str | None = Query(default=None, pattern=DATE_KEY_PATTERN),
    status_filter: TodoStatus = Query(default="all", alias="status"),
):
    statement = select(Todo)

    if date is not None:
        date = validate_query_date(date)
        statement = statement.where(Todo.date == date)

    if status_filter == "active":
        statement = statement.where(Todo.is_completed.is_(False))
    elif status_filter == "completed":
        statement = statement.where(Todo.is_completed.is_(True))

    statement = statement.order_by(Todo.created_at.desc())
    return db.scalars(statement).all()


@app.post(
    "/todos",
    response_model=TodoResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_todo(todo_request: TodoCreate, db: DBSession):
    current_time = now_utc()
    todo = Todo(
        text=validate_not_blank(todo_request.text),
        date=todo_request.date,
        is_completed=False,
        created_at=current_time,
        updated_at=current_time,
    )

    db.add(todo)
    db.commit()
    db.refresh(todo)
    return todo


@app.put("/todos/{todo_id}", response_model=TodoResponse)
def update_todo(todo_id: int, todo_request: TodoUpdate, db: DBSession):
    todo = get_todo_or_404(todo_id, db)

    todo.text = validate_not_blank(todo_request.text)
    todo.is_completed = todo_request.is_completed
    todo.date = todo_request.date
    todo.updated_at = now_utc()

    db.commit()
    db.refresh(todo)
    return todo


@app.delete("/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, db: DBSession):
    todo = get_todo_or_404(todo_id, db)

    db.delete(todo)
    db.commit()
    return None
