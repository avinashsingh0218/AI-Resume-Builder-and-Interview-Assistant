from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class MockAttemptCreate(BaseModel):
    mock_type: str = "Mock 1"
    job_role: Optional[str] = None
    score: float = 0.0
    time_taken: Optional[int] = None
    feedback_summary: Optional[str] = None
    session_id: Optional[int] = None


class MockAttemptOut(BaseModel):
    id: int
    user_id: int
    mock_type: str
    job_role: Optional[str] = None
    score: float
    time_taken: Optional[int] = None
    feedback_summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class MockLeaderboardEntry(BaseModel):
    user_id: int
    full_name: str
    mock_type: str
    best_score: float
    total_attempts: int
    avg_score: float
    latest_attempt: datetime
