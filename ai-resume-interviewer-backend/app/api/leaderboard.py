from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List
from app.database.db import get_db
from app.models.user import User
from app.models.coding_attempt import CodingAttempt
from pydantic import BaseModel

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard"])

class LeaderboardEntry(BaseModel):
    user_id: int
    full_name: str
    total_score: float
    questions_solved: int
    avg_accuracy: float

@router.get("/", response_model=List[LeaderboardEntry])
def get_global_leaderboard(db: Session = Depends(get_db)):
    """
    Get global ranking based on total score and solved questions.
    """
    # Group by user and aggregate
    results = db.query(
        User.id,
        User.full_name,
        func.sum(CodingAttempt.score).label("total_score"),
        func.count(CodingAttempt.id).label("questions_attempted"),
        # Count only solved
        func.count(func.nullif(CodingAttempt.status != "Solved", True)).label("questions_solved")
    ).join(CodingAttempt, User.id == CodingAttempt.user_id) \
     .group_by(User.id) \
     .order_by(desc("total_score")) \
     .limit(50) \
     .all()

    leaderboard = []
    for r in results:
        # Simple accuracy calc for display
        acc = (r.total_score / (r.questions_attempted * 10)) * 100 if r.questions_attempted > 0 else 0
        leaderboard.append({
            "user_id": r.id,
            "full_name": r.full_name,
            "total_score": r.total_score,
            "questions_solved": r.questions_solved,
            "avg_accuracy": round(acc, 1)
        })
    
    return leaderboard

@router.get("/topic/{topic}", response_model=List[LeaderboardEntry])
def get_topic_leaderboard(topic: str, db: Session = Depends(get_db)):
    """Get leaderboard for a specific topic."""
    # Similar to global but filtered by question topic
    from app.models.coding_question import CodingQuestion
    
    results = db.query(
        User.id,
        User.full_name,
        func.sum(CodingAttempt.score).label("total_score"),
        func.count(CodingAttempt.id).label("questions_attempted"),
        func.count(func.nullif(CodingAttempt.status != "Solved", True)).label("questions_solved")
    ).join(CodingAttempt, User.id == CodingAttempt.user_id) \
     .join(CodingQuestion, CodingAttempt.question_id == CodingQuestion.id) \
     .filter(CodingQuestion.topic == topic) \
     .group_by(User.id) \
     .order_by(desc("total_score")) \
     .all()

    return [
        {
            "user_id": r.id,
            "full_name": r.full_name,
            "total_score": r.total_score,
            "questions_solved": r.questions_solved,
            "avg_accuracy": round((r.total_score / (r.questions_attempted * 10)) * 100, 1) if r.questions_attempted > 0 else 0
        } for r in results
    ]
