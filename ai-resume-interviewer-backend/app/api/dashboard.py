from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.db import get_db
from app.models.user import User
from app.models.resume import Resume
from app.models.interview import InterviewSession, InterviewAnswer
from app.core.security import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get dashboard statistics for the current user."""
    total_resumes = db.query(Resume).filter(Resume.user_id == current_user.id).count()

    total_sessions = db.query(InterviewSession).filter(
        InterviewSession.user_id == current_user.id
    ).count()

    # Average interview score
    avg_score_result = db.query(func.avg(InterviewAnswer.score)).join(
        InterviewSession, InterviewAnswer.session_id == InterviewSession.id
    ).filter(InterviewSession.user_id == current_user.id).scalar()

    avg_score = round(float(avg_score_result), 2) if avg_score_result else 0.0

    # Best ATS score
    best_ats = db.query(func.max(Resume.ats_score)).filter(
        Resume.user_id == current_user.id
    ).scalar()

    return {
        "user": current_user.full_name,
        "total_resumes": total_resumes,
        "total_interview_sessions": total_sessions,
        "average_interview_score": avg_score,
        "best_ats_score": round(float(best_ats), 2) if best_ats else 0.0,
    }
