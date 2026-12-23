from typing import Literal

from fastapi import APIRouter, Response, status
from pydantic import BaseModel

from app.db.connection import database_is_available

router = APIRouter(prefix="/api/v1", tags=["health"])


class HealthResponse(BaseModel):
    api: Literal["ok"] = "ok"
    database: Literal["ok", "unavailable"]


@router.get(
    "/health",
    response_model=HealthResponse,
    responses={503: {"model": HealthResponse, "description": "Database unavailable"}},
)
def health(response: Response) -> HealthResponse:
    response.headers["Cache-Control"] = "no-store"
    if database_is_available():
        return HealthResponse(database="ok")
    response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return HealthResponse(database="unavailable")
