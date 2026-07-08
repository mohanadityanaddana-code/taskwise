from typing import Literal

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator

from app.storage import storage

app = FastAPI()

# CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Priority type ---

PriorityType = Literal["low", "medium", "high"]
VALID_PRIORITIES = {"low", "medium", "high"}


# --- Pydantic models ---


class TaskCreate(BaseModel):
    title: str
    priority: PriorityType = "medium"

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("title must not be empty or whitespace-only")
        return v


class TaskUpdate(BaseModel):
    title: str | None = None
    completed: bool | None = None
    priority: PriorityType | None = None

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, v: str | None) -> str | None:
        if v is not None and not v.strip():
            raise ValueError("title must not be empty or whitespace-only")
        return v


class TaskResponse(BaseModel):
    id: int
    title: str
    completed: bool
    priority: str


# --- Endpoints ---


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(body: TaskCreate):
    task = storage.create_task(body.title, priority=body.priority)
    return task


@app.get("/tasks", response_model=list[TaskResponse])
def list_tasks(
    priority: PriorityType | None = Query(default=None),
    sort: Literal["priority"] | None = Query(default=None),
):
    return storage.list_tasks(priority=priority, sort=sort)


@app.patch("/tasks/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, body: TaskUpdate):
    task = storage.update_task(
        task_id,
        title=body.title,
        completed=body.completed,
        priority=body.priority,
    )
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


@app.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int):
    deleted = storage.delete_task(task_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
