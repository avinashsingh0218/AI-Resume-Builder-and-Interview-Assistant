from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.db import get_db
from app.models.user import User
from app.models.coding_attempt import CodingAttempt
from app.models.coding_question import CodingQuestion
from app.core.security import get_current_user
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/coding/attempts", tags=["Coding Attempts"])

class AttemptCreate(BaseModel):
    question_id: int
    code_submitted: str
    status: str  # Solved, Attempted, Failed
    score: float
    time_taken: int  # in seconds

class AttemptOut(BaseModel):
    id: int
    question_id: int
    score: float
    status: str
    created_at: datetime
    class Config:
        from_attributes = True

@router.post("/", response_model=AttemptOut)
def record_attempt(
    data: AttemptCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Record a coding round attempt for the current user."""
    # Verify question exists
    question = db.query(CodingQuestion).filter(CodingQuestion.id == data.question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    # Save attempt
    attempt = CodingAttempt(
        user_id=current_user.id,
        question_id=data.question_id,
        score=data.score,
        status=data.status,
        code_submitted=data.code_submitted,
        time_taken=data.time_taken
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt

@router.get("/me", response_model=List[AttemptOut])
def get_my_attempts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all coding attempts for the current user."""
    return db.query(CodingAttempt).filter(CodingAttempt.user_id == current_user.id).all()
