from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from app.database.db import get_db
from app.models.user import User
from app.models.resume import Resume
from app.models.interview import InterviewSession
from app.schemas.user import UserOut
from app.core.security import get_current_admin

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users", response_model=List[UserOut])
def list_all_users(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Admin-only: List all users in the system."""
    return db.query(User).all()

@router.get("/stats")
def get_platform_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Admin-only: Get platform-wide analytics."""
    total_users = db.query(User).count()
    total_resumes = db.query(Resume).count()
    total_interviews = db.query(InterviewSession).count()
    
    # Average ATS score across all resumes
    avg_ats = db.query(func.avg(Resume.ats_score)).scalar() or 0
    
    return {
        "total_users": total_users,
        "total_resumes": total_resumes,
        "total_interviews": total_interviews,
        "average_ats_score": round(float(avg_ats), 1)
    }
